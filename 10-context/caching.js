import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// Build a long, stable system prompt (needs 512+ tokens to cache)
const policies = Array.from({ length: 60 }, (_, i) =>
    `Policy ${i + 1}: Refund requests for order type ${i + 1} must be reviewed within ${(i % 5) + 1} business days and logged in the support tracker.`
);
const systemPrompt = `You are a support assistant for Acme Store. Follow these policies exactly:\n${policies.join("\n")}`;

const questions = [
    "How long do we have to review a refund for the order type 7?",
    "What about order type 9?",
];

for (const question of questions) {
    const response = await client.messages.create({
        model: "claude-haiku-5-5",
        max_tokens: 200,
        // The stable part, marked for caching
        system: [
            { type: "text", text: systemPrompt, cache_control: { type: "ephemeral"} },
        ],
        // The changing part (after the cache marker)
        messages: [{ role: "user", content: question }],
    });

        const u = response.usage;
    console.log(`\nQ: ${question}`);
    console.log(`  📝 written to cache: ${u.cache_creation_input_tokens}`);
    console.log(`  ♻️  read from cache:  ${u.cache_read_input_tokens}`);
    console.log(`  🆕 regular input:    ${u.input_tokens}`);
    for (const block of response.content) {
        if (block.type === "text") console.log(`  A: ${block.text}`);
    }
}