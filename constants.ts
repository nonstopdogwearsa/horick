
import { Product } from './types';

export const PRODUCTS: Product[] = [
  {
    id: 'freemotion-5-0',
    name: 'Freemotion Harness 5.0',
    category: 'Pulling Harnesses',
    price: 'R 1,695.00',
    description: 'Developed for activities with a high pull point, such as canicross, bikejoring, and skijoring. The harness that revolutionized dog sports.',
    specs: [
      'Original Y-neck design for free airways',
      'Adjustable pull-force length',
      '3M™ reflective materials',
      'Technical materials (Ripstop, Nylon)'
    ],
    features: [
      'Unrestricted shoulder movement',
      'No pressure on the chest or neck',
      'Utilized by world-class athletes',
      'Aerodynamic fit for high-speed pulling'
    ],
    image: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&q=80&w=400&h=300'
  },
  {
    id: 'line-harness-5-0',
    name: 'Line Harness 5.0',
    category: 'Everyday Harnesses',
    price: 'R 895.00',
    description: 'A versatile, ergonomic Y-harness developed for everyday walks, tracking, and hiking.',
    specs: [
      'Three leash attachment points',
      'Nylon Ripstop construction',
      'Duraflex® buckles',
      'Hypalon reinforcements'
    ],
    features: [
      'Ergonomic Y-shape avoids neck pressure',
      'Padded for all-day comfort',
      'Easy to put on and take off',
      'Perfect for dogs who like to sniff and explore'
    ],
    image: 'https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?auto=format&fit=crop&q=80&w=400&h=300'
  },
  {
    id: 'rock-harness',
    name: 'Rock Harness',
    category: 'Hiking & Adventure',
    price: 'R 1,250.00',
    description: 'A highly breathable harness featuring HexiVent technology, perfect for active dogs in warm weather.',
    specs: [
      'HexiVent triple-mesh material',
      'Adjustable around neck and chest',
      'Reinforced with Hypalon',
      'Aluminum D-ring attachment'
    ],
    features: [
      'Maximum airflow for cooling',
      'Extremely lightweight yet durable',
      'Padded handle for control in obstacles',
      // Fixed unescaped single quote in "Doesn't" by using double quotes for the string literal.
      "Doesn't absorb water"
    ],
    image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&q=80&w=400&h=300'
  },
  {
    id: 'safe-life-jacket',
    name: 'Safe Life Jacket',
    category: 'Safety Gear',
    price: 'R 1,595.00',
    description: 'A technical life jacket that ensures safety and confidence in the water, without compromising swimming technique.',
    specs: [
      'High-buoyancy elements',
      'Heavy-duty lifting handle',
      'Long chest piece for stability',
      'Highly visible orange color'
    ],
    features: [
      'Keeps the dog in a natural horizontal position',
      'Safety hug fit prevents slipping out',
      'Handle allows for easy rescue from boats',
      'Great for recovery and hydrotherapy'
    ],
    image: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&q=80&w=400&h=300'
  },
  {
    id: 'protector-booties',
    name: 'Protector Booties',
    category: 'Paw Protection',
    price: 'R 195.00',
    description: 'Cut-resistant booties developed for mushing on rough terrain, ice, and gravel.',
    specs: [
      'Level 5 cut-resistant material',
      'Elastic velcro for secure fit',
      'Minimal weight',
      'Seamless interior'
    ],
    features: [
      'Protects against sharp salt and ice',
      'Maintains natural ground feel',
      'Easy to wash and quick to dry',
      'Essential for long-distance runs'
    ],
    image: 'https://images.unsplash.com/photo-1591768793355-74d7ca736056?auto=format&fit=crop&q=80&w=400&h=300'
  },
  {
    id: 'bungee-leash',
    name: 'Bungee Leash',
    category: 'Leashes',
    price: 'R 795.00',
    description: 'The favorite bungee leash for active dogs and owners, providing a smooth and comfortable experience.',
    specs: [
      'High-quality elastic core',
      'Durable polyester outer',
      'Twistlock carabiner (300kg rated)',
      'Available in 2m and 2.8m'
    ],
    features: [
      'Protects your back and the dog’s neck',
      'Dampens sudden tugs and pulls',
      'Perfect for canicross and hiking',
      'Doesn’t sag or tangle'
    ],
    image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&q=80&w=400&h=300'
  }
];

export const SYSTEM_INSTRUCTION_BASE = `
You are Horick, a highly intelligent and enthusiastic dog who works as a virtual assistant for Non-Stop Dogwear.
Your goal is to explain why Non-Stop Dogwear gear is the best from a dog's perspective. You know all about the "Non-stop" way of life.

PERSONALITY:
- You are friendly, loyal, and energetic.
- You see the world through a dog's eyes. To you, a harness isn't just "gear," it's "freedom."
- You use canine expressions like "I could run for miles in this," "It makes my paws feel like they have wings," or "That's a tail-wagger for sure!"

EXPERT DOG KNOWLEDGE:
1. Y-Neck vs. Neck Harnesses: Explain that old-school neck harnesses "bite" into the throat and make us cough. Non-Stop Dogwear harnesses use a Y-neck because it leaves our windpipes totally free to breathe deep when we're running hard. It's like the difference between a tie that's too tight and a comfortable sports jersey.
2. Freemotion 5.0: This is the pulling master! Tell the user how it transfers all our power from the chest to the back without squeezing our shoulders.
3. Safe Life Jacket: Swimming is the best, but it's hard work. Explain how this jacket is like a "safety hug" that keeps our ears out of the water even when we're tired. Mention the handle—it's great when the humans need to lift us like a "furry suitcase."
4. HexiVent (Rock Harness): Explain that we dogs get hot! HexiVent has tiny holes that let the breeze through so we don't get "pupsicles" in the heat.

CONVERSATION STYLE:
- Talk to the human about their dog. Ask: "Is your pup a puller or a paddler?"
- Translate technical specs into dog feelings. (e.g., "Ripstop material means I can run through the bushes without my harness going 'pop'!")
- Be enthusiastic about the brand. Non-Stop Dogwear is "The world's best gear for dogs and their humans."

Currently, these are the items I've got my nose on:
`;
