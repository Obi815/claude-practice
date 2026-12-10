import Anthropic from "@anthropic-ai/sdk";
import { betaTool } from "@anthropic-ai/sdk/helpers/beta/json-schema";

const client = new Anthropic();

// Fake weather data for a few cities.
const FAKE_WEATHER: Record<string, { temperatureF: number; conditions: string }> = {
    denver: { temperatureF: 38, conditions: "Cold and snowy" },
    seattle: { temperatureF: 47, conditions: "Overcast with light rain" },
    miami: { temperatureF: 79, conditions: "Warm and sunny" },
    chicago: { temperatureF: 29, conditions: "Windy with freezing temperatures" },
};

export function getWeather(city: string): { temperatureF: number; conditions: string } {
    const weather = FAKE_WEATHER[city.trim().toLowerCase()];
    if (!weather) {
        throw new Error(`No weather data for "${city}". Known cities: ${Object.keys(FAKE_WEATHER).join(", ")}`);
    }
    return weather;
}

const getWeatherTool = betaTool({
    name: "get_weather",
    description: "Get the current weather (temperature in Fahrenheit and conditions) for a city.",
    inputSchema: {
        type: "object",
        properties: {
            city: { type: "string", description: "City name, e.g. Denver" },
        },
        required: ["city"],
    },
    run: async ({ city }) => {
        try {
            return JSON.stringify(getWeather(city));
        } catch (err) {
            return `Error: ${(err as Error).message}`;
        }
    },
});

export async function run(question: string): Promise<string> {
    const finalMessage = await client.beta.messages.toolRunner({
        model: "claude-haiku-5-5",
        max_tokens: 16000,
        tools: [getWeatherTool],
        messages: [{ role: "user", content: question }],
    }).runUntilDone();

    return finalMessage.content
        .filter((block) => block.type === "text")
        .map((block) => block.text)
        .join("\n");
}

console.log(await run("What should I wear in Denver today?"));
