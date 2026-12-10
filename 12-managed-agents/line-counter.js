import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// STEP 1: The agent (the chef's job card). Reusable
const agent = await client.beta.agents.create({
    name: "Line Counter",
    model: "claude-haiku-5-5",
    system: "You are a helpful agent that completes small file tasks.",
    tools: [
        {
            type: "agent_toolset_20260401", //Anthropic's bundled bash + file + web tools
            configs: [
                { name: "web_search", enabled: false }, // This job doesn't need the web
                { name: "web_fetch", enabled: false },
            ],
        },
    ],
});
console.log(`🧑‍🍳 Agent: ${agent.id}`);

// STEP 2: The Environment (the kitchen)
const environment = await client.beta.environments.create({
    name: "line-counter-env",
    config: {
        type: "cloud",
        networking: { type: "limited" }, // no internet needed
    },
});
console.log(`🏠 Environment: ${environment.id}`);

// STEP 3: The Session (one order)
const session = await client.beta.sessions.create({
    agent: agent.id,
    environment_id: environment.id,
    title: "Count Lines demo",
});
console.log(`🎫 Session: ${session.id}\n`);

// STEP 4: Open the stream FIRST, then send the kickoff message
const stream = await client.beta.sessions.events.stream(session.id);

await client.beta.sessions.events.send(session.id, {
    events: [
        {
            type: "user.message",
            content: [
                { type: "text", text: "Create a file in the temp directory, count its lines, and report back." },
            ],
        },
    ],
});

// STEP 5: Read events until the agent goes idle
loop: for await (const event of stream){
    switch (event.type) {
        case "agent.message":
            for (const block of event.content){
                if (block.type === "text") process.stdout.write(block.text);
            }
            break;
        case "agent.tool_use":
            console.log(`\n🔧 [tool] ${event.name}`);
            break;
        case "session.status_idle":
            console.log("\n\n--- Agent done ---");
            break loop;
        default:
            console.log(`\n[event] ${event.type}`);
    }
}