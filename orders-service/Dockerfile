# syntax=docker/dockerfile:1

# ---- build ----
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Restore first so the layer is cached until the project file changes
COPY src/OrdersService/OrdersService.csproj src/OrdersService/
RUN dotnet restore src/OrdersService/OrdersService.csproj

COPY src/OrdersService/ src/OrdersService/
RUN dotnet publish src/OrdersService/OrdersService.csproj -c Release -o /app/publish --no-restore /p:UseAppHost=false

# ---- runtime ----
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:5001 \
    Orders__SeedSampleData=true

# Built-in non-root user in the .NET 8 images
USER app
EXPOSE 5001

ENTRYPOINT ["dotnet", "OrdersService.dll"]
