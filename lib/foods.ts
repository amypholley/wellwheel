// Common foods with approximate nutrition for one typical serving, rounded from USDA FoodData Central.
// Meat, fish, beans and grains are cooked weights. Brands and recipes vary, so these are a starting point.
// Where a food is also on the Rainbow Plate, `rb` is its name there, so logging it colors in the plate too.

export type GuideFood = {
  name: string; serving: string; g: number;
  cal: number; fat: number; sat: number; carbs: number; fiber: number | null; sugar: number; protein: number; sodium: number;
  unsat: number; rb?: string; flavors?: string[]; ml?: boolean;
  fnum?: Record<string, number[]>; // label numbers for each flavor (protein drinks)
};
const fromN8 = (name: string, [cal, fat, sat, carbs, fiber, sugar, protein, sodium]: number[]) =>
  ({ name, serving: '', g: 0, cal, fat, sat, carbs, fiber, sugar, protein, sodium, unsat: Math.max(0, Math.round((fat - sat) * 10) / 10) });
// The same drink with a flavor's own label numbers, when we have them
export const withFlavor = (f: GuideFood, flavor?: string): GuideFood => {
  const n = flavor && f.fnum?.[flavor];
  return n ? { ...f, ...fromN8(f.name, n), serving: f.serving, g: f.g } : f;
};
export const hasLabel = (f: GuideFood, flavor?: string) => !!(flavor && f.fnum?.[flavor]);

// name, serving, grams, calories, fat, saturated fat, carbs, fiber, sugars, protein, sodium (mg), rainbow name
type Row = [string, string, number, number, number, number, number, number | null, number, number, number, string?];

const CATS: [string, string, Row[]][] = [
  ['meat', 'Meat & poultry', [
    ['Chicken breast, skinless', '3 oz', 85, 140, 3, 0.9, 0, 0, 0, 26, 63],
    ['Chicken thigh, skinless', '3 oz', 85, 179, 9.3, 2.6, 0, 0, 0, 22, 84],
    ['Turkey breast', '3 oz', 85, 125, 1.8, 0.5, 0, 0, 0, 26, 48],
    ['Ground turkey (93% lean)', '3 oz', 85, 170, 9, 2.5, 0, 0, 0, 22, 75],
    ['Ground beef (85% lean)', '3 oz', 85, 213, 13, 5, 0, 0, 0, 22, 72],
    ['Ground beef (93% lean)', '3 oz', 85, 164, 7.4, 3, 0, 0, 0, 22, 66],
    ['Sirloin steak, lean', '3 oz', 85, 160, 6, 2.3, 0, 0, 0, 26, 50],
    ['Pork chop, lean', '3 oz', 85, 172, 7, 2.5, 0, 0, 0, 26, 55],
    ['Pork tenderloin', '3 oz', 85, 122, 3, 1, 0, 0, 0, 22, 48],
    ['Lamb, lean', '3 oz', 85, 175, 8, 3, 0, 0, 0, 24, 65],
    ['Bacon', '3 slices', 24, 129, 10, 3.3, 0.3, 0, 0, 9, 410],
    ['Breakfast sausage', '2 links', 48, 160, 14, 4.5, 0.7, 0, 0, 8, 390],
    ['Deli ham', '2 oz', 56, 60, 1.5, 0.5, 1.5, 0, 1, 10, 650],
    ['Deli turkey', '2 oz', 56, 60, 1, 0.3, 2, 0, 1, 10, 560],
    ['Hot dog', '1 frank', 45, 150, 13, 5, 1.5, 0, 1, 5, 490],
  ]],
  ['fish', 'Fish & seafood', [
    ['Salmon', '3 oz', 85, 175, 10.5, 2, 0, 0, 0, 19, 52],
    ['Tuna, canned in water', '3 oz', 85, 73, 0.8, 0.2, 0, 0, 0, 16.5, 210],
    ['Shrimp', '3 oz', 85, 84, 0.3, 0.1, 0.2, 0, 0, 20, 95],
    ['Cod', '3 oz', 85, 89, 0.7, 0.1, 0, 0, 0, 19, 66],
    ['Tilapia', '3 oz', 85, 109, 2.3, 0.8, 0, 0, 0, 22, 48],
    ['Sardines, canned in oil', '1 can', 92, 191, 10.5, 1.4, 0, 0, 0, 23, 282],
  ]],
  ['dairy', 'Eggs & dairy', [
    ['Egg', '1 large', 50, 72, 4.8, 1.6, 0.4, 0, 0.2, 6.3, 71],
    ['Egg whites', '3 large', 99, 51, 0.2, 0, 0.7, 0, 0.7, 10.8, 166],
    ['Milk, whole', '1 cup', 244, 149, 8, 4.6, 12, 0, 12, 8, 105],
    ['Milk, 2%', '1 cup', 244, 122, 4.8, 3.1, 12, 0, 12, 8, 115],
    ['Milk, skim', '1 cup', 245, 83, 0.2, 0.1, 12, 0, 12, 8.3, 103],
    ['Greek yogurt, plain nonfat', '1 container', 170, 100, 0.7, 0.2, 6, 0, 5.5, 17, 61],
    ['Yogurt, plain low-fat', '1 cup', 245, 154, 3.8, 2.5, 17, 0, 17, 13, 172],
    ['Cottage cheese (2%)', '1/2 cup', 113, 90, 2.5, 1.5, 5, 0, 4.5, 12, 350],
    ['Cheddar cheese', '1 oz', 28, 114, 9.4, 5.3, 0.4, 0, 0.1, 6.5, 180],
    ['Mozzarella, part-skim', '1 oz', 28, 72, 4.5, 2.9, 0.8, 0, 0.3, 7, 175],
    ['Soy milk, unsweetened', '1 cup', 243, 80, 4, 0.5, 4, 1, 1, 7, 85],
    ['Almond milk, unsweetened', '1 cup', 240, 35, 2.5, 0.2, 1.5, 0.5, 0, 1, 170],
  ]],
  ['beans', 'Beans & plant proteins', [
    ['Black beans', '1/2 cup', 86, 114, 0.5, 0.1, 20, 7.5, 0.3, 7.6, 1],
    ['Pinto beans', '1/2 cup', 86, 122, 0.6, 0.1, 22, 7.7, 0.3, 7.7, 1],
    ['Kidney beans', '1/2 cup', 89, 112, 0.4, 0.1, 20, 6.5, 0.3, 7.7, 1],
    ['White beans', '1/2 cup', 91, 127, 0.6, 0.1, 24, 9.6, 0.3, 7.5, 0, 'White beans'],
    ['Chickpeas', '1/2 cup', 82, 134, 2.1, 0.2, 22.5, 6.2, 3.9, 7.3, 6],
    ['Lentils', '1/2 cup', 99, 115, 0.4, 0.1, 20, 7.8, 1.8, 9, 2],
    ['Black-eyed peas', '1/2 cup', 86, 100, 0.5, 0.1, 18, 5.6, 3, 6.6, 3],
    ['Split peas', '1/2 cup', 98, 116, 0.4, 0.1, 21, 8, 2.9, 8, 2],
    ['Refried beans, canned', '1/2 cup', 120, 120, 1.5, 0.5, 20, 6, 1, 7, 480],
    ['Edamame', '1/2 cup', 75, 94, 4, 0.5, 7, 4, 1.7, 9, 5, 'Edamame'],
    ['Tofu, firm', '3 oz', 85, 80, 4.5, 0.7, 2, 1, 0, 9, 10],
    ['Tempeh', '3 oz', 85, 163, 9.2, 1.9, 6.5, null, 0, 17, 8],
    ['Hummus', '2 tbsp', 30, 70, 5, 0.7, 4, 1.5, 0, 2, 115],
  ]],
  ['nuts', 'Nuts & seeds', [
    ['Almonds', '1 oz', 28, 164, 14, 1.1, 6, 3.5, 1.2, 6, 0],
    ['Peanuts', '1 oz', 28, 166, 14, 2, 6, 2.3, 1.2, 6.7, 2],
    ['Peanut butter', '2 tbsp', 32, 190, 16, 3.3, 7, 2, 3, 7, 140],
    ['Almond butter', '2 tbsp', 32, 196, 17.8, 1.3, 6, 3.3, 1.4, 6.7, 2],
    ['Walnuts', '1 oz', 28, 185, 18.5, 1.7, 3.9, 1.9, 0.7, 4.3, 1],
    ['Cashews', '1 oz', 28, 157, 12.4, 2.2, 8.6, 0.9, 1.7, 5.2, 3],
    ['Pistachios', '1 oz', 28, 159, 12.8, 1.6, 7.7, 3, 2.2, 5.7, 0],
    ['Sunflower seeds', '1 oz', 28, 165, 14, 1.5, 6.8, 3.1, 0.8, 5.5, 1],
    ['Pumpkin seeds', '1 oz', 28, 163, 13.9, 2.5, 4.2, 1.8, 0.4, 8.5, 5],
    ['Chia seeds', '2 tbsp', 24, 117, 7.4, 0.8, 10, 8.3, 0, 4, 4],
    ['Ground flaxseed', '2 tbsp', 14, 75, 6, 0.5, 4, 3.8, 0.2, 2.6, 4],
  ]],
  ['grains', 'Grains & starches', [
    ['White rice', '1 cup', 158, 205, 0.4, 0.1, 45, 0.6, 0.1, 4.3, 2],
    ['Brown rice', '1 cup', 195, 218, 1.6, 0.3, 46, 3.5, 0.7, 4.5, 2],
    ['Quinoa', '1 cup', 185, 222, 3.6, 0.4, 39, 5.2, 1.6, 8.1, 13],
    ['Oatmeal (made with water)', '1 cup', 234, 166, 3.6, 0.6, 28, 4, 0.6, 5.9, 9],
    ['Pasta', '1 cup', 140, 221, 1.3, 0.2, 43, 2.5, 0.8, 8.1, 1],
    ['Whole wheat pasta', '1 cup', 140, 174, 0.8, 0.1, 37, 6.3, 1.1, 7.5, 4],
    ['Couscous', '1 cup', 157, 176, 0.3, 0, 36, 2.2, 0.2, 6, 8],
    ['Whole wheat bread', '1 slice', 32, 80, 1.1, 0.2, 14, 1.9, 1.4, 4, 145],
    ['White bread', '1 slice', 25, 67, 0.8, 0.2, 12.7, 0.6, 1.4, 2.3, 130],
    ['Bagel, plain', '1 medium', 105, 270, 1.5, 0.3, 53, 2.3, 5, 10, 440],
    ['Flour tortilla (8 inch)', '1 tortilla', 49, 146, 3.6, 0.9, 25, 1.7, 1.3, 4, 350],
    ['Corn tortilla (6 inch)', '1 tortilla', 26, 57, 0.7, 0.1, 12, 1.4, 0.2, 1.5, 12],
    ['Popcorn, air-popped', '3 cups', 24, 93, 1.1, 0.2, 19, 3.6, 0.2, 3, 2],
  ]],
  ['fruit', 'Fruits', [
    ['Apples', '1 medium', 182, 95, 0.3, 0.1, 25, 4.4, 19, 0.5, 2, 'Red apples'],
    ['Bananas', '1 medium', 118, 105, 0.4, 0.1, 27, 3.1, 14, 1.3, 1, 'Bananas'],
    ['Oranges', '1 medium', 131, 62, 0.2, 0, 15.4, 3.1, 12.2, 1.2, 0, 'Oranges'],
    ['Tangerines', '1 medium', 88, 47, 0.3, 0, 11.7, 1.6, 9.3, 0.7, 2, 'Tangerines'],
    ['Strawberries', '1 cup', 152, 49, 0.5, 0, 11.7, 3, 7.4, 1, 2, 'Strawberries'],
    ['Blueberries', '1 cup', 148, 84, 0.5, 0, 21, 3.6, 14.7, 1.1, 1, 'Blueberries'],
    ['Raspberries', '1 cup', 123, 64, 0.8, 0, 14.7, 8, 5.4, 1.5, 1, 'Raspberries'],
    ['Blackberries', '1 cup', 144, 62, 0.7, 0, 13.8, 7.6, 7, 2, 1, 'Blackberries'],
    ['Red grapes', '1 cup', 151, 104, 0.2, 0.1, 27, 1.4, 23, 1.1, 3, 'Red grapes'],
    ['Cherries', '1 cup', 138, 87, 0.3, 0.1, 22, 2.9, 17.7, 1.5, 0, 'Cherries'],
    ['Watermelon', '1 cup', 152, 46, 0.2, 0, 11.5, 0.6, 9.4, 0.9, 2, 'Watermelon'],
    ['Cantaloupe', '1 cup', 160, 54, 0.3, 0.1, 13, 1.4, 12.6, 1.3, 26, 'Cantaloupe'],
    ['Pineapple', '1 cup', 165, 82, 0.2, 0, 21.6, 2.3, 16.3, 0.9, 2, 'Pineapple'],
    ['Mango', '1 cup', 165, 99, 0.6, 0.1, 24.7, 2.6, 22.5, 1.4, 2, 'Mango'],
    ['Peaches', '1 medium', 150, 59, 0.4, 0, 14.3, 2.3, 12.6, 1.4, 0, 'Peaches'],
    ['Pears', '1 medium', 178, 101, 0.3, 0, 27, 5.5, 17, 0.6, 2, 'Pears'],
    ['Plums', '1 medium', 66, 30, 0.2, 0, 7.5, 0.9, 6.6, 0.5, 0, 'Plums'],
    ['Kiwi', '1 medium', 69, 42, 0.4, 0, 10, 2.1, 6.2, 0.8, 2, 'Kiwi'],
    ['Pink grapefruit', '1/2 fruit', 123, 52, 0.2, 0, 13, 2, 8.5, 0.9, 0, 'Pink grapefruit'],
    ['Pomegranate', '1/2 cup', 87, 72, 1, 0.1, 16, 3.5, 12, 1.5, 3, 'Pomegranate'],
    ['Avocado', '1/3 avocado', 50, 80, 7.3, 1.1, 4.3, 3.4, 0.3, 1, 4, 'Avocado'],
    ['Raisins', '1/4 cup', 41, 123, 0.2, 0, 32.6, 1.5, 24, 1.3, 4, 'Raisins'],
    ['Dates', '2 dates', 48, 133, 0.1, 0, 36, 3.2, 32, 0.9, 0, 'Dates'],
    ['Dried cranberries', '1/4 cup', 40, 123, 0.5, 0, 33, 2.1, 29, 0, 1, 'Cranberries'],
    ['Applesauce, unsweetened', '1/2 cup', 122, 51, 0.1, 0, 13.8, 1.3, 11.5, 0.2, 2],
  ]],
  ['veg', 'Vegetables', [
    ['Broccoli', '1 cup', 156, 55, 0.6, 0.1, 11, 5.1, 2.2, 3.7, 64, 'Broccoli'],
    ['Spinach', '2 cups', 60, 14, 0.2, 0, 2.2, 1.3, 0.3, 1.7, 47, 'Spinach'],
    ['Kale', '1 cup', 21, 7, 0.3, 0, 0.9, 0.9, 0.2, 0.6, 11, 'Kale'],
    ['Lettuce', '2 cups', 94, 16, 0.3, 0, 3.1, 2, 1.1, 1.2, 8, 'Lettuce'],
    ['Carrots', '1 medium', 61, 25, 0.1, 0, 5.8, 1.7, 2.9, 0.6, 42, 'Carrots'],
    ['Sweet potatoes', '1 medium', 114, 103, 0.2, 0, 24, 3.8, 7.4, 2.3, 41, 'Sweet potatoes'],
    ['Potatoes', '1 medium', 173, 161, 0.2, 0.1, 37, 3.8, 2, 4.3, 17, 'Potatoes'],
    ['Tomatoes', '1 medium', 123, 22, 0.2, 0, 4.8, 1.5, 3.2, 1.1, 6, 'Tomatoes'],
    ['Red bell peppers', '1 medium', 119, 31, 0.4, 0, 7.2, 2.5, 5, 1.2, 5, 'Red bell peppers'],
    ['Green beans', '1 cup', 125, 44, 0.4, 0.1, 9.9, 4, 4.5, 2.4, 1, 'Green beans'],
    ['Peas', '1/2 cup', 80, 67, 0.2, 0, 12.5, 4.4, 4.7, 4.3, 2, 'Peas'],
    ['Corn', '1/2 cup', 82, 79, 1.2, 0.2, 17, 2, 3.7, 2.8, 1, 'Corn'],
    ['Cucumber', '1/2 cup', 52, 8, 0.1, 0, 1.9, 0.3, 0.9, 0.3, 1, 'Cucumber'],
    ['Cauliflower', '1 cup', 124, 29, 0.6, 0.1, 5, 2.9, 2.6, 2.3, 19, 'Cauliflower'],
    ['Zucchini', '1 cup', 180, 27, 0.6, 0.1, 4.8, 1.8, 3.1, 2.1, 5, 'Zucchini'],
    ['Mushrooms', '1 cup', 70, 15, 0.2, 0, 2.3, 0.7, 1.4, 2.2, 4, 'Mushrooms'],
    ['Onions', '1/2 cup', 80, 32, 0.1, 0, 7.5, 1.4, 3.4, 0.9, 3, 'Onions'],
    ['Brussels sprouts', '1 cup', 156, 56, 0.8, 0.2, 11, 4.1, 2.7, 4, 33, 'Brussels sprouts'],
    ['Asparagus', '6 spears', 90, 20, 0.2, 0, 3.7, 1.8, 1.2, 2.2, 13, 'Asparagus'],
    ['Celery', '1 cup', 101, 14, 0.2, 0, 3, 1.6, 1.4, 0.7, 81, 'Celery'],
    ['Cabbage', '1 cup', 70, 18, 0.1, 0, 4, 1.8, 2.2, 0.9, 13],
    ['Butternut squash', '1 cup', 205, 82, 0.2, 0, 21.5, 6.6, 4, 1.8, 8, 'Butternut squash'],
    ['Pumpkin', '1/2 cup', 123, 42, 0.3, 0.2, 10, 3.6, 4, 1.4, 6, 'Pumpkin'],
    ['Beets', '1/2 cup', 85, 37, 0.2, 0, 8.5, 1.7, 6.8, 1.4, 65, 'Beets'],
    ['Eggplant', '1 cup', 99, 35, 0.2, 0, 8.6, 2.5, 3.2, 0.8, 1, 'Eggplant'],
  ]],
  ['extras', 'Fats, sweets & drinks', [
    ['Olive oil', '1 tbsp', 14, 119, 13.5, 1.9, 0, 0, 0, 0, 0],
    ['Canola oil', '1 tbsp', 14, 124, 14, 1, 0, 0, 0, 0, 0],
    ['Butter', '1 tbsp', 14, 102, 11.5, 7.3, 0, 0, 0, 0.1, 91],
    ['Mayonnaise', '1 tbsp', 14, 94, 10, 1.6, 0.1, 0, 0.1, 0.1, 88],
    ['Ranch dressing', '2 tbsp', 30, 130, 13, 2, 2, 0, 1.4, 0.4, 260],
    ['Ketchup', '1 tbsp', 17, 17, 0, 0, 4.5, 0, 3.7, 0.2, 154],
    ['Honey', '1 tbsp', 21, 64, 0, 0, 17, 0, 17, 0.1, 1],
    ['Sugar', '1 tsp', 4, 16, 0, 0, 4.2, 0, 4.2, 0, 0],
    ['Dark chocolate (70–85%)', '1 oz', 28, 170, 12, 7, 13, 3.1, 6.8, 2.2, 6],
    ['Orange juice', '1 cup', 248, 112, 0.5, 0.1, 26, 0.5, 21, 1.7, 2],
    ['Soda (cola)', '12 oz can', 355, 140, 0, 0, 39, 0, 39, 0, 45],
  ]],
];

// Ready-to-drink protein shakes, one bottle each. Numbers are from the brands' nutrition labels as listed in
// Open Food Facts (openfoodfacts.org), rounded, checked December 2026. Each flavor has its own label numbers;
// a flavor with `null` had no label listed, so it uses the drink's typical numbers.
// [calories, fat, saturated fat, carbs, fiber, sugars, protein, sodium mg]
type N8 = [number, number, number, number, number, number, number, number];
type Drink = { name: string; ml: number; base: N8; flavors: [string, N8 | null][] };
const DRINKS: Drink[] = [
  { name: 'Premier Protein shake', ml: 325, base: [160, 3, 1, 4, 1, 1, 30, 230], flavors: [
    ['Chocolate', [160, 3, 1, 4, 2, 1, 30, 230]], ['Vanilla', [160, 3, 0.5, 3, 0, 1, 30, 250]], ['Caramel', [160, 3, 0.5, 3, 1, 1, 30, 350]],
    ['Cookies & Cream', [160, 2.5, 1, 4, 1, 1, 30, 230]], ['Café Latte', [160, 3, 1, 5, 2, 1, 30, 220]], ['Bananas & Cream', [160, 3, 1, 4, 1, 1, 30, 230]],
    ['Strawberries & Cream', [160, 3, 0.5, 3, 0, 1, 30, 230]], ['Peaches & Cream', [160, 3, 0.5, 3, 1, 1, 30, 230]], ['Cake Batter', [160, 3, 0.5, 3, 1, 1, 30, 370]],
    ['Chocolate Peanut Butter', [160, 3, 1, 6, 3, 1, 30, 380]], ['Cinnamon Roll', [160, 3, 0.5, 2, 0, 1, 30, 230]], ['Cookie Dough', [160, 3, 1, 3, 1, 1, 30, 330]],
    ['Chocolate Mint', [160, 3, 1, 4, 2, 1, 30, 180]], ['Coffeehouse Mocha', [160, 3, 1, 5, 2, 1, 30, 230]], ['Caramel Macchiato', [160, 3, 1, 3, 1, 1, 30, 280]],
    ['Salted Caramel Popcorn', [160, 3, 1, 4, 1, 1, 30, 370]], ['Root Beer Float', [160, 3, 0.5, 3, 1, 1, 30, 230]], ['Orange Cream Swirl', [160, 3, 0.5, 3, 0, 1, 30, 250]],
    ['Lemon Bar', [160, 3, 0.5, 3, 0, 1, 30, 250]], ['Pumpkin Spice', [160, 3, 0.5, 2, 0, 1, 30, 230]], ['Winter Mint Chocolate', [160, 3, 1, 5, 3, 1, 30, 180]],
    ['Decadent Dark Chocolate', [170, 3, 1, 7, 2, 3, 30, 310]], ['White Chocolate Raspberry', [170, 3, 1, 5, 1, 3, 30, 230]],
    ['Chocolate Covered Strawberry', [170, 3, 1, 6, 2, 3, 30, 240]], ['Salted Caramel Truffle', [170, 3, 1, 7, 2, 3, 30, 350]]] },
  { name: 'Oikos Pro drink', ml: 207, base: [120, 1.5, 1, 5, 0, 4, 23, 120], flavors: [
    ['Strawberry Banana', [120, 1.5, 1, 5, 0, 4, 23, 120]], ['Peach', [120, 1.5, 1, 5, 0, 4, 23, 100]], ['Mango Pineapple', [140, 1.5, 1, 8, 0, 4, 23, 120]],
    ['Vanilla', null], ['Mixed Berry', null]] },
  { name: 'Lean Body protein shake', ml: 500, base: [270, 8, 1, 9, 3, 0, 40, 360], flavors: [
    ['Chocolate', [270, 8, 1, 9, 3, 0, 40, 360]], ['Vanilla', [270, 8, 1, 9, 3, 0, 40, 360]], ['Salted Caramel', [280, 9, 1, 9, 3, 0, 40, 520]],
    ['Cookies & Cream', [270, 8, 1, 9, 3, 0, 40, 420]], ['Banana', [260, 9, 1, 5, 3, 0, 40, 360]], ['Café Mocha', [270, 8, 1, 9, 3, 0, 40, 360]],
    ['Chocolate Peanut Butter', [270, 8, 1, 9, 3, 0, 40, 360]], ['Orange Creamsicle', [270, 8, 1, 9, 3, 0, 40, 360]], ['Piña Colada', [270, 8, 1, 9, 5, 0, 40, 360]],
    ['Strawberry', null]] },
  { name: 'Core Power', ml: 414, base: [170, 4.5, 3, 8, 2, 5, 26, 260], flavors: [
    ['Chocolate', [170, 4.5, 3, 8, 2, 5, 26, 260]], ['Vanilla', [170, 4.5, 3, 6, 1, 5, 26, 260]], ['Strawberry Banana', [170, 4.5, 3, 7, 1, 6, 26, 280]],
    ['Banana', [170, 4.5, 2.5, 8, 1, 7, 26, 280]]] },
  { name: 'Core Power Elite', ml: 414, base: [230, 3.5, 2, 9, 2, 7, 42, 260], flavors: [
    ['Chocolate', [230, 3.5, 2, 9, 2, 7, 42, 260]], ['Strawberry Banana', [230, 3.5, 2, 8, 0, 7, 42, 250]], ['Vanilla', null]] },
  { name: 'fairlife Nutrition Plan', ml: 340, base: [150, 2.5, 1.5, 4, 1, 2, 30, 230], flavors: [
    ['Chocolate', [150, 2.5, 1.5, 4, 1, 2, 30, 230]], ['Vanilla', [150, 2.5, 1.5, 3, 0, 2, 30, 220]], ['Salted Caramel', null], ['Strawberry', null]] },
  { name: 'Jocko Molk protein shake', ml: 330, base: [180, 4.5, 1, 5, 1, 2, 30, 250], flavors: [
    ['Chocolate', null], ['Vanilla', [180, 4.5, 1, 5, 1, 2, 30, 250]], ['Sweet Cream Coffee', [180, 5, 1, 5, 1, 2, 30, 150]],
    ['Banana Cream', [180, 4.5, 1, 4, 1, 2, 30, 250]], ['Raspberry Gelato', [180, 4.5, 1, 5, 1, 2, 30, 160]], ['Fruity Cereal', [180, 4.5, 1, 5, 1, 2, 30, 160]]] },
  { name: 'Chobani Complete shake', ml: 296, base: [170, 2.5, 1.5, 16, 3, 12, 20, 120], flavors: [
    ['Vanilla', [170, 2.5, 1.5, 16, 3, 12, 20, 120]], ['Mixed Berry Vanilla', [170, 2.5, 1.5, 16, 3, 12, 20, 120]], ['Chocolate', null], ['Strawberry Banana', null]] },
  { name: 'Muscle Milk protein shake', ml: 330, base: [160, 4.5, 1, 8, 4, 0, 25, 200], flavors: [
    ['Knockout Chocolate', [160, 4.5, 1, 9, 5, 0, 25, 230]], ['Vanilla Crème', [160, 4.5, 1, 8, 6, 0, 25, 210]], ['Strawberries ’N Crème', [160, 4.5, 1, 8, 4, 0, 25, 190]],
    ['Cookies ’N Crème', [170, 4.5, 1, 9, 4, 0, 25, 190]], ['Banana Crème', null]] },
  { name: 'Muscle Milk Pro Series (40 g)', ml: 414, base: [210, 2.5, 0.5, 11, 6, 1, 40, 230], flavors: [
    ['Knockout Chocolate', null], ['Intense Vanilla', [210, 2.5, 0, 10, 6, 1, 40, 230]], ['Chocolate Peanut Butter', [210, 2, 0.5, 11, 6, 1, 40, 230]],
    ['Cookies ’N Crème', [200, 2.5, 1, 9, 5, 1, 40, 290]], ['Slammin’ Strawberry', null]] },
  { name: 'Ensure Max Protein', ml: 330, base: [150, 1.5, 0.5, 6, 4, 1, 30, 230], flavors: [
    ['Milk Chocolate', [160, 1.5, 0.5, 7, 4, 1, 30, 240]], ['French Vanilla', [150, 1.5, 0.5, 6, 2, 1, 30, 140]], ['Café Mocha', [150, 1, 0.5, 6, 2, 1, 30, 250]],
    ['Creamy Strawberry', [150, 2, 0.5, 6, 4, 1, 30, 230]], ['Mixed Berry', [150, 1.5, 0.5, 6, 2, 1, 30, 140]], ['Birthday Cake', [150, 2, 0.5, 6, 4, 1, 30, 230]],
    ['Dreamsicle', [160, 2, 0.5, 7, 4, 1, 30, 240]]] },
  { name: 'Quest protein shake', ml: 325, base: [170, 3, 0.5, 4, 1, 1, 30, 250], flavors: [
    ['Chocolate', [170, 3.5, 1, 4, 1, 1, 30, 280]], ['Vanilla', [170, 3, 0.5, 3, 0, 1, 30, 250]], ['Coffee', [170, 3, 0.5, 4, 0, 1, 30, 250]],
    ['Salted Caramel', null], ['Cookies & Cream', null]] },
  { name: 'Quest Protein Milkshake (45 g)', ml: 414, base: [230, 4, 1, 4, 0, 2, 45, 300], flavors: [
    ['Chocolate', [230, 4, 1.5, 6, 2, 2, 45, 400]], ['Vanilla', [230, 4, 1, 3, 0, 2, 45, 300]], ['Strawberry', [230, 4, 1, 4, 0, 2, 45, 300]]] },
  { name: 'Atkins protein shake', ml: 325, base: [160, 9, 1.5, 6, 3, 1, 15, 230], flavors: [
    ['Milk Chocolate Delight', null], ['French Vanilla', null], ['Dark Chocolate Royale', [160, 9, 2, 6, 4, 1, 15, 260]],
    ['Creamy Cinnamon Swirl', [160, 9, 2, 7, 5, 1, 15, 190]], ['Strawberry', null], ['Café Caramel', null], ['Pumpkin Spice Latte', [170, 10, 2, 6, 3, 1, 15, 250]]] },
  { name: 'Atkins Plus protein shake (30 g)', ml: 325, base: [170, 5, 1, 9, 7, 1, 30, 250], flavors: [
    ['Milk Chocolate', [170, 5, 1, 9, 7, 1, 30, 250]], ['Chocolate Peanut Butter', [190, 5, 1, 9, 7, 1, 30, 260]], ['Café Latte', [170, 3, 0.5, 9, 7, 1, 30, 380]],
    ['Creamy Vanilla', null]] },
  { name: 'SlimFast Advanced Nutrition shake', ml: 325, base: [180, 9, 1.5, 7, 5, 1, 20, 180], flavors: [
    ['Vanilla Cream', [180, 9, 1.5, 7, 5, 1, 20, 150]], ['Creamy Chocolate', null], ['Strawberries & Cream', null], ['Mocha Cappuccino', null]] },
  { name: 'OWYN plant protein shake', ml: 355, base: [180, 7, 1, 8, 3, 4, 20, 270], flavors: [
    ['Dark Chocolate', [180, 7, 1, 8.5, 4, 4, 20, 300]], ['Cold Brew Coffee', [180, 7, 1, 8, 3, 4, 20, 270]], ['Pumpkin Spice', [180, 7, 1, 8, 3, 4, 20, 270]],
    ['Cookies & Creamless', [170, 7, 1, 9, 3, 4, 20, 250]], ['Smooth Vanilla', null], ['Strawberry Banana', null]] },
  { name: 'OWYN Pro Elite (32 g)', ml: 355, base: [200, 6.5, 1, 5.5, 4.5, 0, 32, 340], flavors: [
    ['Chocolate', [200, 6.5, 1, 5.5, 4.5, 0, 32, 340]], ['Vanilla', [200, 7, 1, 3, 3, 0, 30, 270]]] },
  { name: 'Orgain 30 g protein shake', ml: 330, base: [160, 3, 0.5, 7, 2, 1, 30, 280], flavors: [
    ['Chocolate Fudge', [160, 3, 0.5, 7, 2, 1, 30, 280]], ['Vanilla Bean', [160, 3, 0.5, 4, 2, 1, 30, 350]], ['Café Latte', [170, 3, 0.5, 6, 2, 1, 30, 340]],
    ['Fruity Cereal', [160, 3, 0.5, 3, 2, 1, 30, 200]]] },
  { name: 'Orgain plant protein shake', ml: 330, base: [140, 4.5, 1, 7, 3, 0, 20, 540], flavors: [
    ['Creamy Chocolate', [140, 4.5, 1, 7, 3, 0, 20, 540]], ['Vanilla Bean', null]] },
];
CATS.splice(5, 0, ['drinks', 'Protein drinks', []]);

export const GUIDE: { id: string; name: string; foods: GuideFood[] }[] = CATS.map(([id, name, rows]) => ({
  id, name,
  foods: rows.map(([name, serving, g, cal, fat, sat, carbs, fiber, sugar, protein, sodium, rb]): GuideFood => ({
    name, serving, g, cal, fat, sat, carbs, fiber, sugar, protein, sodium, rb,
    unsat: Math.max(0, Math.round((fat - sat) * 10) / 10), // approximate: total fat minus saturated
  })).concat(id === 'drinks' ? DRINKS.map((d): GuideFood => ({
    ...fromN8(d.name, d.base), serving: '1 bottle', g: d.ml, ml: true, flavors: d.flavors.map(([f]) => f),
    fnum: Object.fromEntries(d.flavors.filter(([, n]) => n).map(([f, n]) => [f, n!])),
  })) : [])}));
// Chip groups on the Food tab
export const GUIDE_GROUPS: [string, string[]][] = [
  ['Proteins', ['meat', 'fish', 'dairy', 'beans', 'nuts', 'drinks']],
  ['Fruits & vegetables', ['fruit', 'veg']],
  ['Everything else', ['grains', 'extras']],
];
