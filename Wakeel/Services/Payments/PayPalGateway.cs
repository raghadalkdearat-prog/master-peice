using System.Globalization;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;

namespace Wakeel.Services.Payments;

public sealed record PayPalOptions(bool Enabled,string? ClientId,string? Secret,bool Live,decimal UsdPerJod)
{
    public bool Ready=>Enabled && !string.IsNullOrWhiteSpace(ClientId) && !string.IsNullOrWhiteSpace(Secret) && UsdPerJod>0;
    public decimal Quote(decimal dinars)=>decimal.Round(dinars*UsdPerJod,2,MidpointRounding.AwayFromZero);
}

public sealed class PayPalGateway(HttpClient http,PayPalOptions options)
{
    internal sealed class FundingDeclined() : HttpRequestException("PayPal funding declined.",null,HttpStatusCode.UnprocessableEntity);
    internal const string Currency="USD";
    internal static string Value(decimal amount)=>amount.ToString("0.00",CultureInfo.InvariantCulture);

    internal async Task<JsonElement> Create(string key,decimal amount)=>await Send(HttpMethod.Post,"v2/checkout/orders",key,new {
        intent="CAPTURE",
        purchase_units=new[]{new {custom_id=key,amount=new {currency_code=Currency,value=Value(amount)}}},
        payment_source=new {paypal=new {experience_context=new {shipping_preference="NO_SHIPPING",user_action="PAY_NOW"}}}
    });

    internal Task<JsonElement> Order(string order)=>Send(HttpMethod.Get,"v2/checkout/orders/"+Uri.EscapeDataString(order));

    internal async Task<JsonElement> Capture(string order,bool reportDecline=false)
    {
        var path="v2/checkout/orders/"+Uri.EscapeDataString(order)+"/capture";
        try{return await Send(HttpMethod.Post,path,"capture-"+order,new {},reportDecline);}
        catch(HttpRequestException ex) when(ex is not FundingDeclined &&
            ex.StatusCode is (HttpStatusCode.UnprocessableEntity or HttpStatusCode.Conflict))
        {
            return await Order(order);
        }
    }

    internal Task<JsonElement> Refund(string capture,string? refund)=>refund==null
        ?Send(HttpMethod.Post,"v2/payments/captures/"+Uri.EscapeDataString(capture)+"/refund","refund-"+capture,new {})
        :Send(HttpMethod.Get,"v2/payments/refunds/"+Uri.EscapeDataString(refund));

    internal static string? Field(JsonElement value,string name)=>
        value.ValueKind==JsonValueKind.Object && value.TryGetProperty(name,out var field) && field.ValueKind==JsonValueKind.String
            ?field.GetString():null;

    internal static bool MatchesAmount(JsonElement amount,decimal? expected)=>
        Field(amount,"currency_code")==Currency &&
        decimal.TryParse(Field(amount,"value"),NumberStyles.AllowDecimalPoint,CultureInfo.InvariantCulture,out var value) &&
        value==expected;

    private async Task<JsonElement> Send(HttpMethod method,string path,string? key=null,object? payload=null,bool reportDecline=false)
    {
        if(!options.Ready)throw new CheckoutException("الدفع عبر PayPal غير متاح حاليًا.");
        using var tokenRequest=new HttpRequestMessage(HttpMethod.Post,"v1/oauth2/token");
        tokenRequest.Headers.Authorization=new AuthenticationHeaderValue("Basic",
            Convert.ToBase64String(Encoding.UTF8.GetBytes(options.ClientId+":"+options.Secret)));
        tokenRequest.Content=new FormUrlEncodedContent(new Dictionary<string,string>{{"grant_type","client_credentials"}});
        using var tokenResponse=await http.SendAsync(tokenRequest);
        tokenResponse.EnsureSuccessStatusCode();
        var token=Field(await tokenResponse.Content.ReadFromJsonAsync<JsonElement>(),"access_token")
            ??throw new InvalidDataException("PayPal access token missing.");
        using var request=new HttpRequestMessage(method,path);
        request.Headers.Authorization=new AuthenticationHeaderValue("Bearer",token);
        if(key!=null){
            request.Headers.Add("PayPal-Request-Id",key);
            request.Headers.Add("Prefer","return=representation");
        }
        if(payload!=null)request.Content=JsonContent.Create(payload,options:new JsonSerializerOptions(JsonSerializerDefaults.Web));
        using var response=await http.SendAsync(request);
        if(reportDecline && response.StatusCode==HttpStatusCode.UnprocessableEntity){
            var error=await response.Content.ReadFromJsonAsync<JsonElement>();
            if(error.TryGetProperty("details",out var details) && details.ValueKind==JsonValueKind.Array &&
                details.EnumerateArray().Any(d=>Field(d,"issue") is "INSTRUMENT_DECLINED" or "PAYER_CANNOT_PAY" or "MAX_NUMBER_OF_PAYMENT_ATTEMPTS_EXCEEDED"))
                throw new FundingDeclined();
        }
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<JsonElement>();
    }
}
