	using System.Text;
	using Backend.Authentication;
	using Backend.Data;
	using Backend.Middleware;
	using Backend.Repositories;
	using Backend.Services;
	using Microsoft.AspNetCore.Authentication.JwtBearer;
	using Microsoft.EntityFrameworkCore;
	using Microsoft.IdentityModel.Tokens;
	using Microsoft.OpenApi.Models;

	var builder = WebApplication.CreateBuilder(args);
	var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") ?? throw new InvalidOperationException("ConnectionStrings:DefaultConnection is not configured.");
	var jwtKey = builder.Configuration["Jwt:Secret"] ?? throw new InvalidOperationException("Jwt:Secret is not configured.");
	builder.Services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionString));
	builder.Services.AddScoped<IUserRepository, UserRepository>();
	builder.Services.AddScoped<ILeadRepository, LeadRepository>();
	builder.Services.AddScoped<IAuthService, AuthService>();
	builder.Services.AddScoped<IUserService, UserService>();
	builder.Services.AddScoped<ILeadService, LeadService>();
	builder.Services.AddScoped<JwtTokenGenerator>();
	builder.Services.AddControllers();
	builder.Services.AddEndpointsApiExplorer();
	builder.Services.AddSwaggerGen(options =>
	{
		options.SwaggerDoc("v1", new OpenApiInfo { Title = "Lead Management API", Version = "v1" });
		options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme { Name = "Authorization", Type = SecuritySchemeType.Http, Scheme = "bearer", BearerFormat = "JWT", In = ParameterLocation.Header, Description = "Enter: Bearer {token}" });
		options.AddSecurityRequirement(new OpenApiSecurityRequirement { [new OpenApiSecurityScheme { Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" } }] = Array.Empty<string>() });
	});
	builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(options =>
	{
		options.TokenValidationParameters = new TokenValidationParameters { ValidateIssuerSigningKey = true, IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)), ValidateIssuer = true, ValidIssuer = builder.Configuration["Jwt:Issuer"], ValidateAudience = true, ValidAudience = builder.Configuration["Jwt:Audience"], ValidateLifetime = true, ClockSkew = TimeSpan.FromMinutes(1) };
	});
	builder.Services.AddAuthorization();
	var corsOrigins = builder.Configuration["Cors:AllowedOrigins"]?? "http://localhost:5173,https://dh-leadcrm.netlify.app,https://dh-leadcrm.vercel.app";
	var allowedOriginsList = new System.Collections.Generic.List<string>(corsOrigins.Split(',', StringSplitOptions.RemoveEmptyEntries));
	if (!allowedOriginsList.Contains("https://dh-leadcrm.vercel.app")) allowedOriginsList.Add("https://dh-leadcrm.vercel.app");
	if (!allowedOriginsList.Contains("https://dh-leadcrm.netlify.app")) allowedOriginsList.Add("https://dh-leadcrm.netlify.app");
	var allowedOrigins = allowedOriginsList.ToArray();
	builder.Services.AddCors(options => options.AddPolicy("Frontend", policy => policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod().AllowCredentials()));

	var app = builder.Build();
	app.UseMiddleware<ExceptionHandlingMiddleware>();
	if (app.Environment.IsDevelopment()) { app.UseSwagger(); app.UseSwaggerUI(); }
	app.UseCors("Frontend");
	app.UseHttpsRedirection();
	app.UseAuthentication();
	app.UseAuthorization();
	app.MapControllers();

	using (var scope = app.Services.CreateScope())
	{
		await DbInitializer.SeedAsync(scope.ServiceProvider, builder.Configuration);
	}

	await app.RunAsync();
