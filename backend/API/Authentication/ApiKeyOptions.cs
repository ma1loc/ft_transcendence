
using Microsoft.AspNetCore.Authentication;

namespace API.Authentication;

public class ApiKeyOptions : AuthenticationSchemeOptions
{
    public string HeaderName { get; set; } = "X-API-Key";
}
