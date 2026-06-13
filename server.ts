import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API Route for recipe generation
app.post("/api/recipes", async (req, res) => {
  try {
    const { ingredients, mode, customApiKey } = req.body;

    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ error: "Missing or invalid ingredients array." });
    }

    // Determine API Key: Client state custom code or server environment secret
    const activeApiKey = (customApiKey && typeof customApiKey === "string" && customApiKey.trim() !== "")
      ? customApiKey.trim()
      : process.env.GEMINI_API_KEY;

    if (!activeApiKey || activeApiKey === "MY_GEMINI_API_KEY") {
      return res.status(400).json({
        error: "Gemini API key is not configured. Please add your key in the app Settings or contact the administrator.",
        isConfigError: true
      });
    }

    // Initialize Server-side GenAI SDK
    const ai = new GoogleGenAI({
      apiKey: activeApiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    // Build user ingredients string
    const ingredientText = ingredients
      .map((ing) => `- ${ing.name} (${ing.quantity} ${ing.unit})`)
      .join("\n");

    const modePrompt = mode === "only-available"
      ? "Strictest restriction: generate recipes using ONLY the ingredients provided in the pantry. Do not include any other main ingredients. (Common basic pantry ingredients like salt, black pepper, cooking oil, water are acceptable auxiliary items)."
      : "Open recommendation: use the user's pantry ingredients as the primary components, but you can also suggest recipes that require a few standard outside ingredients (like garlic, flour, butter, spices, milk, or baking powder) if they match the style. Clearly indicate which items are pantry matches and which are extra.";

    const prompt = `Generate a set of 3 appetizing, realistic, and practical recipes based on the user's current pantry list.

USER'S PANTRY:
${ingredientText}

RECIPE FILTER MODE:
${modePrompt}

Please provide exactly 3 diverse recipes. Render their parameters according to the exact JSON schema provided.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an elite, creative high-end home chef and culinary assistant. Your job is to generate inspiring, easy-to-follow, delicious recipes utilizing the ingredients from the user's pantry. Avoid overly complex cooking slang, and write instructions that are clear, rewarding, and precise. Always output strictly valid JSON conforming to the requested schema. Do not include markdown codeblocks around the output.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "List of recommended recipes",
          items: {
            type: Type.OBJECT,
            properties: {
              name: {
                type: Type.STRING,
                description: "Name of the recipe",
              },
              difficulty: {
                type: Type.STRING,
                description: "Difficulty level (Easy, Medium, Hard)",
              },
              prepTime: {
                type: Type.STRING,
                description: "Preparation time, e.g. 5 mins",
              },
              cookTime: {
                type: Type.STRING,
                description: "Cooking time, e.g. 15 mins",
              },
              description: {
                type: Type.STRING,
                description: "Short appetizing description of the dish",
              },
              ingredients: {
                type: Type.ARRAY,
                description: "Pantry and auxiliary ingredients needed",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "Ingredient name" },
                    amount: { type: Type.STRING, description: "Quantity / serving size (e.g. 2 units, 1/2 cup, 1 tbsp)" },
                    isPantryItem: { type: Type.BOOLEAN, description: "True if user already has this in their pantry" }
                  },
                  required: ["name", "amount", "isPantryItem"]
                }
              },
              instructions: {
                type: Type.ARRAY,
                description: "Step-by-step instructions to prepare the recipe",
                items: {
                  type: Type.STRING
                }
              },
              pantryMatchPercentage: {
                type: Type.INTEGER,
                description: "Approximate percentage of ingredients required that are met by the pantry items. An integer from 0 to 100."
              }
            },
            required: ["name", "difficulty", "prepTime", "cookTime", "description", "ingredients", "instructions", "pantryMatchPercentage"]
          }
        }
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("Empty response generated by Gemini model.");
    }

    const recipes = JSON.parse(textOutput.trim());
    return res.json({ recipes });
  } catch (error: any) {
    console.error("Error generating recipes:", error);
    return res.status(500).json({ error: error.message || "Internal server error during recipe generation." });
  }
});

// Configure Vite middleware or production static files asset serving
async function configureServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Start the server listening on PORT 3000 and 0.0.0.0
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

configureServer();
