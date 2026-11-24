using System.ComponentModel.DataAnnotations;

namespace API.DTOs;

public sealed record UpdateUserRoleDto(
    [Required]
    [RegularExpression("^(Admin|User)$", ErrorMessage = "Role must be Admin or User.")]
    string Role);