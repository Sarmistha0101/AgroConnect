
using System.Net.Http.Headers;
using System.Text.Json;
using AgroConnect.Application.DTOs.CropDisease;
using AgroConnect.Application.Interfaces;

namespace AgroConnect.Infrastructure.Services;

public class CropDiseaseService : ICropDiseaseService
{
    private readonly HttpClient _httpClient;

    private readonly JsonSerializerOptions _jsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower
    };

    public CropDiseaseService(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<CropDiseasePredictionResponse> PredictAsync(
        Stream imageStream,
        string fileName,
        string contentType,
        string selectedCrop,
        CancellationToken cancellationToken = default)
    {
        using var formData = new MultipartFormDataContent();

        using var imageContent = new StreamContent(imageStream);

        imageContent.Headers.ContentType =
            new MediaTypeHeaderValue(contentType);

        formData.Add(imageContent, "file", fileName);

        formData.Add(
            new StringContent(selectedCrop),
            "selected_crop");

        using var response = await _httpClient.PostAsync(
            "/predict",
            formData,
            cancellationToken);

        response.EnsureSuccessStatusCode();

        var responseContent = await response.Content.ReadAsStringAsync(
            cancellationToken);

        using var jsonDocument = JsonDocument.Parse(responseContent);

        var predictionJson = jsonDocument.RootElement
            .GetProperty("prediction");

        var prediction = predictionJson.Deserialize<CropDiseasePredictionResponse>(
            _jsonOptions);

        if (prediction == null)
        {
            throw new InvalidOperationException(
                "The AI service returned an invalid prediction response.");
        }

        return prediction;
    }
}
