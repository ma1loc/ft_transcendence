using System.ComponentModel.DataAnnotations;

namespace API.DTOs;

public sealed record UpdateUserRoleDto(
    [property: Required]
    [property: RegularExpression("^(Admin|User)$", ErrorMessage = "Role must be Admin or User.")]
    string Role);