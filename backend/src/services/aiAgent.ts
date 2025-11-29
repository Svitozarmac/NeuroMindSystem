// Node wrapper to call crew.py for AI agent


// Import Node.js child_process spawn to run Python scripts
import { spawn } from "child_process";

// Function to run the Python AI agents and return their JSON output
export async function runNewsResearchCrew(): Promise<any> {
    return new Promise((resolve, reject) => {
        // Spawn a Python process, pointing to your entry point script
        const process = spawn('python3', ["nms_ai_agents/src/main.py"]);

        // Buffers to collect stdout and stderr
        let data = "";
        let error = "";

        // Collect standard output (JSON from Python)
        process.stdout.on("data", (chunk) => {
            data += chunk.toString();
        })

        // Collect error output if Python fails
        process.stderr.on("data", (chunk) => {
            error += chunk.toString();
        });

        // When the Python process closes, check exit code
        process.on("close", (code) => {
            if (code != 0) {
                // Non-zero exit code means error
                reject(new Error('Python process exited with code ${code}: ${error}'));
            } else {
                try {
                    // Parse JSON string returned by Python
                    const parsed = JSON.parse(data);
                    resolve(parsed);
                } catch (err) {
                    // If parsing fails, reject
                    reject(new Error("Failed to parse Python output as JSON"))
                }
            }
        })
    })
}
 
    
