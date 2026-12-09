using System.Text.Json;
namespace Wakeel.Services.Assistant;
public record AssistantDraft(string? ServiceId,string? Province,string? DepartmentId,string? Description);
public record Prediction(string Intent,AssistantDraft? Draft,int[]? Evidence=null);
public sealed class OllamaAssistantClient(HttpClient http,IConfiguration config)
{
    static readonly object field=new {type="string"};
    static object Schema(string[] intents)=>new {type="object",additionalProperties=false,required=new[]{"intent","evidence","draft"},
        properties=new {intent=new {type="string",@enum=intents},evidence=new {type="array",maxItems=8,items=new{type="integer",minimum=1}},
        draft=new {anyOf=new object[]{new {type="null"},new {type="object",additionalProperties=false,required=new[]{"serviceId","province","departmentId","description"},
        properties=new {serviceId=field,province=field,departmentId=field,description=field}}}}}};
    public async Task<Prediction> Ask(string context,string question,string[] intents,CancellationToken ct)
    {
        using var response=await http.PostAsJsonAsync("api/chat",new {model=config["Assistant:Ollama:Model"],stream=false,think=false,keep_alive="30m",
            options=new {num_ctx=8192,temperature=0.2,num_predict=480},format=Schema(intents),messages=new[]{new {role="system",content=context},new {role="user",content=question}}},ct);
        response.EnsureSuccessStatusCode();
        using var json=await response.Content.ReadFromJsonAsync<JsonDocument>(ct);
        return JsonSerializer.Deserialize<Prediction>(json!.RootElement.GetProperty("message").GetProperty("content").GetString()!,JsonSerializerOptions.Web)??throw new JsonException();
    }
    public async Task Warm(CancellationToken ct){
        using var r=await http.PostAsJsonAsync("api/chat",new {model=config["Assistant:Ollama:Model"],messages=Array.Empty<object>(),stream=false,think=false,keep_alive="30m",options=new {num_ctx=8192}},ct);
        r.EnsureSuccessStatusCode();
    }
}
public sealed class AssistantWarmup(OllamaAssistantClient client,ILogger<AssistantWarmup> log):BackgroundService{
    protected override async Task ExecuteAsync(CancellationToken ct){try{await client.Warm(ct);}catch(Exception){log.LogWarning("Assistant warm-up unavailable.");}}
}