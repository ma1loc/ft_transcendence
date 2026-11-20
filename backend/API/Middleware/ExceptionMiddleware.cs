using System.Net;
using System.Text.Json;
using API.Errors;
using System.ComponentModel.DataAnnotations;
using System.Security.Authentication;
using Core.Exceptions;

namespace API.Middleware;

public class ExceptionMiddleware(
    IHostEnvironment env,
    RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            if (context.Response.HasStarted)
                throw;

            var statusCode = ex switch
            {
                BadHttpRequestException requestException => requestException.StatusCode,
                ValidationException => (int)HttpStatusCode.BadRequest,
                AuthenticationException => (int)HttpStatusCode.Unauthorized,
                ForbiddenException => (int)HttpStatusCode.Forbidden,
                NotFoundException => (int)HttpStatusCode.NotFound,
                _ => (int)HttpStatusCode.InternalServerError
            };
            context.Response.StatusCode = statusCode;

            context.Response.ContentType = "application/json";

            var response = statusCode != 500
                ? new ApiErrorResponse(statusCode, ex.Message, null)
                : env.IsDevelopment()
                ? new ApiErrorResponse(
                    500, ex.Message, ex.StackTrace)
                : new ApiErrorResponse(
                    500, "An unexpected error occurred", null);

            var options = new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            };

            await context.Response.WriteAsync(
                JsonSerializer.Serialize(response, options));
        }
    }
}
