using System.Data;
using Microsoft.EntityFrameworkCore;
using Wakeel.Data;
namespace Wakeel.Services.Assistant;
public record Quota(decimal Balance,int FreeRemaining);
public sealed class AssistantWalletStore(ApplicationDbContext db)
{
    async Task<object[]> Call(string procedure,params (string,string)[] args){
        await db.Database.OpenConnectionAsync();
        try{
            await using var cmd=db.Database.GetDbConnection().CreateCommand();
            cmd.CommandType=CommandType.StoredProcedure;cmd.CommandText=procedure;
            foreach(var (name,value) in args){var p=cmd.CreateParameter();p.ParameterName=name;p.Value=value;cmd.Parameters.Add(p);}
            await using var rows=await cmd.ExecuteReaderAsync();
            if(!await rows.ReadAsync())throw new DataException("Missing wallet result.");
            var values=new object[rows.FieldCount];rows.GetValues(values);return values;
        }finally{await db.Database.CloseConnectionAsync();}
    }
    public async Task<Quota> Read(string uid){var r=await Call("dbo.GetAssistantQuota",("@UserId",uid));return new((decimal)r[0],(int)r[1]);}
    public async Task<string> Charge(string uid,string kind,string reference){
        var r=await Call("dbo.ChargeAssistantUse",("@UserId",uid),("@Kind",kind),("@Reference",reference));return (string)r[1];
    }
}