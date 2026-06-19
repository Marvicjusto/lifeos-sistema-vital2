import { SimpleTaskBlock, ScheduledTask, TaskCategoryDef } from "../types";

export interface AIPlanResult {
  blocks: {
    title: string;
    category: string;
    color: string;
    iconKey: string;
    section: 'TODAY' | 'POSTPONED';
    tasks: {
      text: string;
      priorityType?: 'URGENT' | 'IMPORTANT';
      priorityLevel?: number;
    }[];
    stages?: {
      name: string;
      emoji: string;
      allocatedHours: number;
      tasks: { text: string }[];
    }[];
  }[];
  agendaItems: {
    taskText: string;
    blockTitle: string;
    startTime: string; // "HH:mm"
    endTime: string;   // "HH:mm"
    estimatedMinutes: number;
  }[];
}

// Helper to extract emoji
export const extractEmoji = (text: string): { emoji: string; cleanText: string } => {
  if (!text) return { emoji: '', cleanText: '' };
  // Matches standard colorful emojis and pictographs, ignoring digits/characters
  const emojiRegex = /^(\p{Extended_Pictographic}|\p{Emoji_Presentation})/u;
  const trimmed = text.trim();
  const match = trimmed.match(emojiRegex);
  if (match) {
    const emoji = match[0];
    const cleanText = trimmed.slice(emoji.length).trim();
    return { emoji, cleanText };
  }
  return { emoji: '', cleanText: trimmed };
};

/**
 * Super smart local heuristic parser for task planning when offline or missing key.
 */
export const parseTaskPromptOffline = (
  prompt: string,
  existingBlocks: SimpleTaskBlock[],
  categories: TaskCategoryDef[]
): AIPlanResult => {
  const result: AIPlanResult = {
    blocks: [],
    agendaItems: []
  };

  // Split prompt into separate sentences/thoughts
  const lines = prompt.split(/[.\n;]|\by\b/i).map(l => l.trim()).filter(l => l.length > 3);
  
  let currentHour = new Date().getHours() || 9;
  let currentMin = 0;

  lines.forEach((line) => {
    // Determine category
    let category = 'EMPRESA';
    let color = 'indigo';
    let iconKey = 'Briefcase';

    const textLower = line.toLowerCase();
    
    if (textLower.match(/creativ|idea|diseñ|escribir|pintar|dibuj|música|cancion/)) {
      category = 'CREATIVO';
      color = 'amber';
      iconKey = 'Zap';
    } else if (textLower.match(/salud|gym|ejercicio|entrenar|correr|meditar|comer|desayun|cenar/)) {
      category = 'SALUD';
      color = 'emerald';
      iconKey = 'Heart';
    } else if (textLower.match(/casa|limpiar|cocinar|lavar|supermercado|compras|familia|hijo/)) {
      category = 'CASA';
      color = 'orange';
      iconKey = 'Home';
    } else if (textLower.match(/web|pagina|hosting|dns|vercel|prestamosbumba|lifeos|programar|codigo/)) {
      category = 'PAGINAS WEBS';
      color = 'blue';
      iconKey = 'Globe';
    }

    // Check if it belongs to an existing block name
    let matchedBlock = existingBlocks.find(b => 
      textLower.includes(b.title.toLowerCase()) || 
      b.title.toLowerCase().includes(textLower)
    );

    // Try to extract time e.g. "a las 3", "3:30", "15:00", "5pm"
    let startTime = '';
    let endTime = '';
    let durationMins = 60;

    // Matches patterns like "3:30", "15:00", "9am", "5pm", "a las 10"
    const timeMatch = line.match(/(?:a\s+las\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
    if (timeMatch) {
      let hr = parseInt(timeMatch[1]);
      const min = timeMatch[2] ? parseInt(timeMatch[2]) : 0;
      const ampm = timeMatch[3] ? timeMatch[3].toLowerCase() : '';

      if (ampm === 'pm' && hr < 12) hr += 12;
      if (ampm === 'am' && hr === 12) hr = 0;
      if (!ampm && hr < 8) hr += 12; // heuristic: single digits < 8 are likely pm

      startTime = `${hr.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
      
      // Heuristic duration
      if (textLower.includes('reunion') || textLower.includes('reunir') || textLower.includes('llamada')) {
        durationMins = 30;
      } else if (textLower.includes('largo') || textLower.includes('programar')) {
        durationMins = 120;
      }
      
      const endTotalMins = hr * 60 + min + durationMins;
      const endHr = Math.floor(endTotalMins / 60) % 24;
      const endMin = endTotalMins % 60;
      endTime = `${endHr.toString().padStart(2, '0')}:${endMin.toString().padStart(2, '0')}`;
    }

    // Priority
    let priorityType: 'URGENT' | 'IMPORTANT' | undefined = undefined;
    if (textLower.includes('urgente') || textLower.includes('importantisimo') || textLower.includes('rapido')) {
      priorityType = 'URGENT';
    } else if (textLower.includes('importante') || textLower.includes('prioritario')) {
      priorityType = 'IMPORTANT';
    }

    // Clean task text
    let taskText = line
      .replace(/(?:a\s+las\s+)?\d{1,2}(?::\d{2})?\s*(am|pm)?/gi, '')
      .replace(/(?:urgente|importante|prioritario|rapido)/gi, '')
      .replace(/^(tengo que|necesito|quiero|hacer|voy a)\s+/i, '')
      .trim();
    
    // Capitalize first letter
    if (taskText) {
      taskText = taskText.charAt(0).toUpperCase() + taskText.slice(1);
    }

    if (!taskText || taskText.length < 3) return;

    // Assign to a Block
    const blockTitle = matchedBlock ? matchedBlock.title : `${iconKey === 'Globe' ? '💻' : iconKey === 'Home' ? '🏠' : iconKey === 'Heart' ? '❤️' : iconKey === 'Zap' ? '⚡' : '🚀'} ${matchedBlock ? matchedBlock.title : 'Tareas de ' + category}`;
    
    // Check if we already staged this block in result
    let resBlock = result.blocks.find(b => b.title === blockTitle);
    if (!resBlock) {
      resBlock = {
        title: blockTitle,
        category,
        color,
        iconKey,
        section: 'TODAY',
        tasks: []
      };
      result.blocks.push(resBlock);
    }

    resBlock.tasks.push({
      text: taskText,
      priorityType,
      priorityLevel: priorityType ? 1 : undefined
    });

    if (startTime && endTime) {
      result.agendaItems.push({
        taskText,
        blockTitle,
        startTime,
        endTime,
        estimatedMinutes: durationMins
      });
    }
  });

  return result;
};

/**
 * Main parser calling Gemini API with advanced context and fallbacks.
 */
export const parseTaskPromptWithAI = async (
  prompt: string,
  existingBlocks: SimpleTaskBlock[],
  categories: TaskCategoryDef[],
  customApiKey?: string
): Promise<AIPlanResult> => {
  const apiKey = customApiKey || process.env.GEMINI_API_KEY || '';
  
  if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
    console.warn("Using offline NLP parser (no valid Gemini API Key).");
    return parseTaskPromptOffline(prompt, existingBlocks, categories);
  }

  const existingBlockTitles = existingBlocks.map(b => b.title).join(', ');
  const categoryNames = categories.map(c => c.label).join(', ');

  const systemInstructions = `
You are the LifeOS AI planner. Your job is to parse a user's natural language planning text and return a beautifully structured, highly relevant JSON containing the task blocks (lists), specific tasks, stages (if any), and scheduled times to add directly to their LifeOS system.

Current valid Categories: [${categoryNames}]
Current existing task lists/blocks: [${existingBlockTitles}]
Current Date/Time Context: ${new Date().toLocaleDateString('es-ES')} (${new Date().toLocaleTimeString('es-ES')})

Rules for splitting tasks:
1. Reuse existing lists/blocks if they match in theme or name (e.g. if the user says "Prestamosbumba" and there is a list "💻 Prestamosbumba", add the tasks there).
2. If creating a new list/block, add a fun/themed emoji at the very beginning of the name (e.g., "🏠 ALLIANCE", "💮 ESCUELA DE CHOFERES").
3. Assign lists/blocks to one of the valid Categories: ${categoryNames}.
4. If a list represents a structured project or has multiple steps, you can define "stages" (phases) with sub-tasks, emojis, and budgeted hours.
5. If the user mentions times (e.g. "a las 10:30", "después de comer a las 2pm", "hoy a las 5 de la tarde") or durations (e.g. "por 30 min", "1 hora"), parse them into agendaItems.
6. Set priorityType ('URGENT' or 'IMPORTANT') and priorityLevel (1-3) based on text emphasis ("urgente!", "esto es muy importante").

Your response MUST be ONLY valid JSON matching this schema:
{
  "blocks": [
    {
      "title": "🏠 ALLIANCE",
      "category": "GENERAL",
      "color": "amber",
      "iconKey": "Home",
      "section": "TODAY",
      "tasks": [
        {
          "text": "Dar seguimiento",
          "priorityType": "URGENT",
          "priorityLevel": 1
        }
      ],
      "stages": [
        {
          "name": "Fase 1: Configuración",
          "emoji": "⚙️",
          "allocatedHours": 2,
          "tasks": [
            { "text": "Instalar dependencias" }
          ]
        }
      ]
    }
  ],
  "agendaItems": [
    {
      "taskText": "Dar seguimiento",
      "blockTitle": "🏠 ALLIANCE",
      "startTime": "09:30",
      "endTime": "10:30",
      "estimatedMinutes": 60
    }
  ]
}
`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: systemInstructions },
              { text: `User Prompt: "${prompt}"` }
            ]
          }
        ],
        generationConfig: {
          responseMimeType: 'application/json'
        }
      })
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const jsonText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!jsonText) throw new Error("Empty AI response");

    const result = JSON.parse(jsonText) as AIPlanResult;
    return result;
  } catch (error) {
    console.error("Gemini API call failed, falling back to offline parser:", error);
    return parseTaskPromptOffline(prompt, existingBlocks, categories);
  }
};
