namespace Wakeel.Services.Accounts;

internal static class MobileAccountLinks
{
    internal const int Port=7281;
    private static readonly object MobileRequestKey=new();

    private static readonly HashSet<string> ReadOnlyPaths=new(StringComparer.Ordinal)
    {
        "/account/password-reset-completed",
        "/master-login/login.css",
        "/master-login/password-recovery.css",
        "/master-login/password-recovery.js",
        "/shared/interface-language.css",
        "/shared/interface-language.js",
        "/shared/interface-language-workspaces.js",
        "/master-landing-page/assets/wakeel-mark.png"
    };

    internal static Uri? ConfiguredOrigin(IConfiguration configuration)
    {
        var value=configuration["PasswordRecovery:MobileOrigin"];
        if(string.IsNullOrWhiteSpace(value))return null;
        if(Uri.TryCreate(value,UriKind.Absolute,out var origin) && origin.Scheme==Uri.UriSchemeHttps &&
            origin.HostNameType==UriHostNameType.Dns && !origin.IsLoopback && origin.IsDefaultPort &&
            origin.AbsolutePath=="/" && origin.UserInfo=="" && origin.Query=="" && origin.Fragment=="")
            return origin;
        throw new InvalidOperationException("PasswordRecovery:MobileOrigin must be an HTTPS DNS origin.");
    }

    internal static bool IsMobileRequest(HttpContext context)=>context.Items.ContainsKey(MobileRequestKey);

    internal static async Task FilterAsync(HttpContext context,RequestDelegate next,string publicHost)
    {
        var addressMatches=string.Equals(context.Request.Host.Host,publicHost,StringComparison.OrdinalIgnoreCase);
        if(context.Connection.LocalPort==Port)
        {
            if(!addressMatches || !Allowed(context.Request) ||
                !string.Equals(context.Request.Headers["X-Forwarded-Proto"],"https",StringComparison.OrdinalIgnoreCase))
            {
                context.Response.StatusCode=StatusCodes.Status404NotFound;
                return;
            }

            // This listener accepts HTTP only from the loopback tunnel connector.
            context.Request.Scheme="https";
            context.Items[MobileRequestKey]=true;
        }
        else if(addressMatches)
        {
            context.Response.StatusCode=StatusCodes.Status404NotFound;
            return;
        }

        await next(context);
    }

    private static bool Allowed(HttpRequest request)
    {
        var path=request.Path.Value ?? "";
        if(path is "/account/confirm-email" or "/account/reset-password")
            return HttpMethods.IsGet(request.Method) || HttpMethods.IsPost(request.Method);

        return (HttpMethods.IsGet(request.Method) || HttpMethods.IsHead(request.Method)) &&
            ReadOnlyPaths.Contains(path);
    }
}
