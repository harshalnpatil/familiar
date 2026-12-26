using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.Graphics.Imaging;
using Microsoft.Windows.AI;
using Microsoft.Windows.AI.Imaging;
using Windows.Graphics.Imaging;
using Windows.Storage;
using Windows.Storage.Streams;

namespace Familiar.WindowsAiOcrHelper;

internal static class Program
{
    public static async Task<int> Main(string[] args)
    {
        try
        {
            var options = CliOptions.Parse(args);
            if (string.IsNullOrWhiteSpace(options.ImagePath))
            {
                throw new InvalidOperationException("The --image argument is required.");
            }

            var result = await RunAsync(options);
            var json = JsonSerializer.Serialize(result, new JsonSerializerOptions
            {
                DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
            });
            Console.Out.WriteLine(json);
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(error.Message);
            return 1;
        }
    }

    private static async Task<OcrPayload> RunAsync(CliOptions options)
    {
        var file = await StorageFile.GetFileFromPathAsync(options.ImagePath);
        using var stream = await file.OpenAsync(FileAccessMode.Read);
        var decoder = await BitmapDecoder.CreateAsync(stream);
        var softwareBitmap = await decoder.GetSoftwareBitmapAsync();

        if (TextRecognizer.GetReadyState() == AIFeatureReadyState.NotReady)
        {
            var readyResult = await TextRecognizer.EnsureReadyAsync();
            if (readyResult.Status != AIFeatureReadyResultState.Success)
            {
                throw new InvalidOperationException(readyResult.ExtendedError?.Message ?? "Windows AI OCR model is not ready.");
            }
        }

        var recognizer = await TextRecognizer.CreateAsync();
        var imageBuffer = ImageBuffer.CreateForSoftwareBitmap(softwareBitmap);
        var recognizedText = recognizer.RecognizeTextFromImage(imageBuffer);

        var lines = recognizedText?.Lines?
            .Select(line => line.Text?.Trim())
            .Where(line => !string.IsNullOrWhiteSpace(line))
            .Cast<string>()
            .ToArray() ?? Array.Empty<string>();

        return new OcrPayload(
            new OcrMeta(
                checked((int)decoder.PixelWidth),
                checked((int)decoder.PixelHeight),
                string.IsNullOrWhiteSpace(options.Languages) ? Array.Empty<string>() : options.Languages.Split(','),
                "microsoft.windows.ai.imaging.textrecognizer"),
            lines);
    }

    private sealed record CliOptions(string ImagePath, string Languages)
    {
        public static CliOptions Parse(string[] args)
        {
            string imagePath = string.Empty;
            string languages = string.Empty;

            for (var index = 0; index < args.Length; index += 1)
            {
                var argument = args[index];
                if (string.Equals(argument, "--image", StringComparison.OrdinalIgnoreCase) && index + 1 < args.Length)
                {
                    imagePath = args[index + 1];
                    index += 1;
                    continue;
                }

                if (string.Equals(argument, "--languages", StringComparison.OrdinalIgnoreCase) && index + 1 < args.Length)
                {
                    languages = args[index + 1];
                    index += 1;
                }
            }

            return new CliOptions(imagePath, languages);
        }
    }

    private sealed record OcrPayload(OcrMeta Meta, IReadOnlyList<string> Lines);
    private sealed record OcrMeta(int Image_Width, int Image_Height, IReadOnlyList<string> Languages, string Model);
}
