using System.Net.Http.Json;
using System.Text.Json;

namespace Wakeel.Services.Payments;

public sealed class CliqJoPaccPaymentProvider(HttpClient client, IConfiguration config) : IPaymentProvider
{
    public string Name => "CliQ";

    public sealed record Initiation(string MessageId, string? InstructionId);

    private Uri Endpoint(string? messageId = null)
    {
        if (!string.Equals(config["JoPacc:Environment"], "Sandbox", StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException("JoPACC Sandbox configuration required.");
        var origin = new Uri(config["JoPacc:BaseUrl"] ?? throw new InvalidOperationException("Missing JoPacc:BaseUrl."));
        var path = config["JoPacc:InitiationPath"] ?? throw new InvalidOperationException("Missing JoPacc:InitiationPath.");
        var url = new Uri(origin, path.TrimEnd('/') + (messageId == null ? "" : "/" + Uri.EscapeDataString(messageId)));
        if (url.Scheme != "https" || url.Authority != origin.Authority) throw new InvalidOperationException("Invalid JoPACC endpoint.");
        return url;
    }

    public async Task<Initiation> InitiateAsync(CheckoutRequest checkout, CancellationToken ct)
    {
        if (checkout.Currency != "JOD" || checkout.Amount <= 0 || !checkout.MerchantReference.StartsWith("PAY-", StringComparison.Ordinal))
            throw new ArgumentException("Invalid checkout.");
        var amount = new { amount = checkout.Amount, currency = checkout.Currency };
        using var request = new HttpRequestMessage(HttpMethod.Post, Endpoint());
        request.Headers.Add("x-interactions-id", Guid.NewGuid().ToString());
        request.Headers.Add("x-idempotency-key", checkout.MerchantReference);
        request.Content = JsonContent.Create(new {
            groupHeader = new { batchBooking = "true", numberOfTrx = "1", paymentMethod = "DOMESTIC.CLIQ",
                totalTrxAmount = amount, batchPurpose = "PIS.IPS.Initiation.ecom" },
            instructionsInfo = new[] { new { trxAmount = amount, identifications = new { endToEnd = checkout.MerchantReference },
                remittanceInformation = new { unstructured = new[] { checkout.Description } } } }
        });
        using var response = await client.SendAsync(request, ct);
        response.EnsureSuccessStatusCode();
        using var body = await response.Content.ReadFromJsonAsync<JsonDocument>(ct) ?? throw new InvalidDataException("Empty initiation response.");
        var root = body.RootElement;
        var messageId = root.GetProperty("messageId").GetString();
        if (string.IsNullOrWhiteSpace(messageId)) throw new InvalidDataException("Missing messageId.");
        string? instructionId = null;
        if (root.TryGetProperty("instructionsInfo", out var items) && items.ValueKind == JsonValueKind.Array && items.GetArrayLength() == 1
            && items[0].TryGetProperty("instructionId", out var instruction)) instructionId = instruction.GetString();
        return new(messageId, instructionId);
    }

    public async Task<Checkout> CreatePaymentAsync(CheckoutRequest request)
    {
        var initiation=await InitiateAsync(request,CancellationToken.None);
        return new(initiation.MessageId,request.ReturnUrl.PathAndQuery,initiation.InstructionId);
    }

    public async Task<ProviderStatus?> GetStatusAsync(string reference)
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, Endpoint(reference));
        request.Headers.Add("x-interactions-id", Guid.NewGuid().ToString());
        using var response = await client.SendAsync(request);
        response.EnsureSuccessStatusCode();
        using var body=await response.Content.ReadFromJsonAsync<JsonDocument>() ?? throw new InvalidDataException("Missing status response.");
        // Terminal values and settlement evidence must first be verified against the sandbox.
        return null;
    }

    public bool ValidateNotification(byte[] body, string timestamp, string signature) => false;
}