import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { imageBase64, mediaType, scanType, apiKey } = await req.json();

    if (!apiKey) {
      return NextResponse.json({ error: 'No API key provided' }, { status: 400 });
    }

    const client = new Anthropic({ apiKey });

    const prompts: Record<string, string> = {
      inbody: `Analyze this InBody or body composition scan image. Extract all available data and return as JSON with these fields (use null for missing): { weight: number, bodyFat: number, muscleMass: number, bmi: number, visceralFat: number, totalBodyWater: number, skeletalMuscleMass: number, basalMetabolicRate: number, date: string }`,
      strava: `Analyze this Strava activity screenshot. Extract all available data and return as JSON: { activityType: string, name: string, date: string, duration: number, distance: number, pace: string, calories: number, avgHeartRate: number, elevationGain: number }`,
      food: `Analyze this food label or meal photo. Extract nutritional info and return as JSON: { foodName: string, servingSize: string, calories: number, protein: number, carbs: number, fat: number, fiber: number }`,
      workout: `Analyze this workout screenshot or log. Extract workout data and return as JSON: { workoutType: string, name: string, date: string, duration: number, exercises: [{name: string, sets: number, reps: number, weight: number}], calories: number, notes: string }`,
      other: `Analyze this fitness-related image and extract any relevant health or fitness data. Return as JSON with any applicable fields from: weight, bodyFat, muscleMass, calories, protein, carbs, fat, workoutType, duration, distance, date, notes, and any other relevant fields you can identify.`,
    };

    const prompt = prompts[scanType] || prompts.other;

    const response = await client.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType,
                data: imageBase64,
              },
            },
            {
              type: 'text',
              text: prompt + '\n\nReturn ONLY valid JSON, no markdown, no explanation.',
            },
          ],
        },
      ],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      const match = text.match(/\{[\s\S]*\}/);
      parsed = match ? JSON.parse(match[0]) : { raw: text };
    }

    return NextResponse.json({ data: parsed, scanType });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
