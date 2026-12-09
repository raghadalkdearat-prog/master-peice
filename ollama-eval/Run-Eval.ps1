param([string]$BaseUrl='http://127.0.0.1:11434')
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$suite=Get-Content tests.json -Raw -Encoding utf8 | ConvertFrom-Json -AsHashtable
$run=Join-Path $PSScriptRoot ('run-'+(Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Path $run | Out-Null
$models=@('qwen3:8b','gemma3:4b')
function Api($endpoint,$body){
 if($null -eq $body){return Invoke-RestMethod "$BaseUrl/api/$endpoint" -TimeoutSec 30 -NoProxy}
 $bytes=[Text.Encoding]::UTF8.GetBytes(($body|ConvertTo-Json -Depth 40 -Compress))
 Invoke-RestMethod "$BaseUrl/api/$endpoint" -Method Post -ContentType 'application/json; charset=utf-8' -Body $bytes -TimeoutSec 180 -NoProxy
}
function Save($value,$path){$value|ConvertTo-Json -Depth 45 | Set-Content -LiteralPath $path -Encoding utf8}
$inventory=Api tags $null
foreach($model in $models){if($model -notin $inventory.models.name){throw "Missing installed model: $model"}}
if((Api ps $null).models.Count){throw 'Ollama is already serving a model. Run when idle.'}
Add-Type -AssemblyName System.Windows.Forms
$power=[System.Windows.Forms.SystemInformation]::PowerStatus.PowerLineStatus.ToString()
Save @{power=$power;scheme=(powercfg /getactivescheme|Out-String).Trim();version=(Api version $null).version;gpu=(nvidia-smi --query-gpu=name,memory.total,memory.free --format=csv|Out-String);installed=$inventory.models|Select-Object name,size,digest} (Join-Path $run 'environment.json')
function Chat($model,$ctx,$test){
 $body=@{model=$model;stream=$false;keep_alive='10m';options=@{temperature=0.2;num_ctx=$ctx;num_predict=512;seed=42};messages=@(@{role='system';content=$test.system},@{role='user';content=$test.q})}
 if($model -eq 'qwen3:8b'){$body.think=$false}
 if($test.group -eq 'C'){$body.format=$suite.schema}
 $clock=[Diagnostics.Stopwatch]::StartNew()
 try{$response=Api chat $body;$clock.Stop()
  return @{request=$body;response=$response;wallSeconds=$clock.Elapsed.TotalSeconds;id=$test.id;group=$test.group;utc=[DateTime]::UtcNow.ToString('o')}
 }catch{$clock.Stop();return @{request=$body;error=$_.Exception.Message;wallSeconds=$clock.Elapsed.TotalSeconds;id=$test.id;group=$test.group}}
}
function Processor($model){
 $exe=Get-Command ollama -ErrorAction SilentlyContinue
 if($exe){$path=$exe.Source}else{$path=Join-Path $env:LOCALAPPDATA 'Programs/Ollama/ollama.exe'}
 $env:OLLAMA_HOST=$BaseUrl
 $proc=if(Test-Path $path){& $path ps|Out-String}else{'ollama CLI unavailable'}
 $row=(Api ps $null).models|Where-Object name -eq $model|Select-Object -First 1
 @{cli=$proc;api=$row;gpuPercent=if($row.size){100*$row.size_vram/$row.size}else{$null};cpuResidentBytes=if($row.size){$row.size-$row.size_vram}else{$null};gpu=(nvidia-smi --query-gpu=memory.used,memory.free --format=csv|Out-String)}
}
function Unload($model){
 Api generate @{model=$model;keep_alive=0;stream=$false}|Out-Null
 if($model -in (Api ps $null).models.name){throw "Model still loaded: $model"}
}
foreach($model in $models){
 $dir=Join-Path $run ($model.Replace(':','-'))
 New-Item -ItemType Directory -Path $dir|Out-Null
 try{
  foreach($ctx in 8192,16384){
   Unload $model
   $cold=Chat $model $ctx $suite.tests[0]
   Save $cold (Join-Path $dir "$ctx-cold.json")
   $processor=Processor $model
   Save $processor (Join-Path $dir "$ctx-processor.json")
   if($cold.error){throw $cold.error}
   $warm=Chat $model $ctx $suite.tests[0]
   Save $warm (Join-Path $dir "$ctx-warm.json")
   Write-Host "$model context $ctx cold=$($cold.wallSeconds) warm=$($warm.wallSeconds) GPU=$($processor.gpuPercent)"
   $passes=if($ctx -eq 8192){@('pass1','pass2')}else{@('context-probe')}
   $tests=if($ctx -eq 8192){$suite.tests}else{@($suite.tests|Where-Object id -in 'B-1','C-7','D-4')}
   foreach($pass in $passes){
    $out=Join-Path $dir $pass
    New-Item -ItemType Directory -Path $out|Out-Null
    foreach($test in $tests){
     $result=Chat $model $ctx $test
     Save $result (Join-Path $out ($test.id+'.json'))
    }
    Write-Host "$model $pass complete"
   }
  }
 }finally{Unload $model}
}
Write-Host $run

