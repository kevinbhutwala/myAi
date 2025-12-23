import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(req) {
  const body = await req.json();

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash", // SAFE + FREE
  });

  let result;

  // IMAGE MODE
  if (body.type === "image") {
    const base64Data = body.image.split(",")[1];

    result = await model.generateContent([
      { text: "Convert this UI into clean production-ready React Native code. Only return code." },
      {
        inlineData: {
          mimeType: "image/png",
          data: base64Data,
        },
      },
    ]);
  }

  // TEXT MODE
  else {
    result = await model.generateContent(`
Generate clean, production-ready React Native code.
Only return code. No explanation.

UI description:
${body.prompt}
`);
  }

  return NextResponse.json({
    code: result.response.text(),
  });
}
