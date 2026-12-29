// Restaurant menus for the food log. RULE: only numbers from the restaurant's own nutrition page or guide.
// Never estimate or work out a number. If the guide has no number, says "less than 1", or contradicts itself,
// write _ (it shows as blank). If a restaurant has no official guide we could read, leave the restaurant out.
// Each block: id, name, other names people type, the menu, where it came from (+ the date printed on the guide), optional note.
// Each menu line: name | serving | calories, fat, saturated fat, carbs, fiber, sugars, protein, sodium (mg)
// Lines starting with # are the menu's sections. When you re-check the numbers, change CHECKED.

export const CHECKED = '2026-12-29';
export type MenuItem = { name: string; serving: string; cal?: number; fat?: number; sat?: number; carbs?: number; fiber?: number; sugar?: number; protein?: number; sodium?: number };
export type Restaurant = { id: string; name: string; aka: string[]; src: string; dated?: string; note?: string; sections: { name: string; items: MenuItem[] }[] };

const SIDES = 'Sides are listed on their own, so add each one you had.';
const PARTS = 'This restaurant lists each part on its own. Add each part you had.';
type Info = { src: string; dated?: string; note?: string };
const RAW: [string, string, string[], string, Info][] = [
  ['bojangles', 'Bojangles', ['bojangle', 'bo'], `
# Chicken
Chicken Breast | 1 piece | 540,29,10,24,1,0,41,580
Chicken Leg | 1 piece | 190,13,4.5,8,0,0,10,370
Chicken Thigh | 1 piece | 240,10,3.5,14,1,0,21,600
Chicken Wing | 1 piece | 150,8,3.5,8,0,0,10,300
Supremes | 4 pieces | 500,25,7,33,0,0,32,920
Bo's Chicken Tenders, 3 piece | 3 pieces | 310,10,4,17,0,1,36,1220
Bo's Chicken Tenders, 4 piece | 4 pieces | 410,14,5,23,1,2,48,1630
Bo's Chicken Tenders, 5 piece | 5 pieces | 510,17,7,29,1,2,60,2040
Bo Bites, 4 piece | 4 pieces | 220,12,6,12,0,1,16,510
Bo Bites, 6 piece | 6 pieces | 320,18,9,18,1,1,24,760
Chicken Rice Bowl (no biscuit) | 1 bowl | 780,27,10,86,12,11,48,3550
# Sandwiches & wraps
Grilled Chicken Sandwich | 1 sandwich | 570,33,6,36,1,6,29,1350
Grilled Chicken Club Sandwich | 1 sandwich | 690,39,9,39,1,8,46,2130
# Breakfast
Bacon, Egg & Cheese Biscuit | 1 biscuit | 510,27,11,40,0,5,28,1750
Cajun Filet Biscuit | 1 biscuit | 570,27,9,57,1,4,23,1720
Bo's Chicken Biscuit | 1 biscuit | 570,27,9,57,1,4,23,1720
Southern Filet Biscuit | 1 biscuit | 550,27,9,54,1,4,23,1390
Cheddar Bo Biscuit | 1 biscuit | 490,30,9,39,0,3,15,970
Country Ham & Egg Biscuit | 1 biscuit | 460,25,9,38,1,4,20,1730
Country Ham Biscuit | 1 biscuit | 380,20,8,38,1,4,14,1570
Egg & Cheese Biscuit | 1 biscuit | 430,25,10,39,0,4,13,1150
Gravy Biscuit | 1 biscuit | 430,21,8,49,1,8,11,1480
Plain Biscuit | 1 biscuit | 310,15,6,37,1,4,6,780
Sausage & Egg Biscuit | 1 biscuit | 550,34,13,38,1,4,21,1320
Sausage Biscuit | 1 biscuit | 470,28,11,38,1,4,15,1160
Steak Biscuit | 1 biscuit | 620,40,17,48,1,4,16,1400
Bo-Tato Rounds, small | 1 small | 260,16,5,27,2,0,2,590
Bo-Tato Rounds, medium | 1 medium | 390,24,7,40,3,0,3,880
Grits | 1 individual | 90,0,0,21,1,0,2,5
# Sides
Seasoned Fries, small | 1 small | 360,21,7,39,3,0,3,320
Seasoned Fries, medium | 1 medium | 450,26,9,49,4,0,4,400
Cajun Pintos | 1 individual | 130,0.5,0,24,7,5,7,850
Dirty Rice | 1 individual | 170,6,1.5,23,0,1,5,680
Cole Slaw | 1 individual | 170,11,1.5,20,2,17,1,240
Green Beans | 1 individual | 20,0,0,5,2,2,1,500
Macaroni 'N Cheese | 1 individual | 280,18,8,21,1,3,8,830
Mashed Potatoes 'N Gravy | 1 individual | 120,3,1,18,1,2,4,630
# Salads & soups
Grilled Chicken Salad (no dressing) | 1 salad | 360,17,8,9,2,2,40,1180
Chicken Supremes Salad (no dressing) | 1 salad | 420,22,10,23,2,2,29,530
Bo Bites Salad (no dressing) | 1 salad | 430,24,14,21,3,3,33,700
Bo's House Salad | 1 salad | 780,54,17,27,1,6,49,1790
# Desserts & shakes
Bo-Berry Biscuit | 1 biscuit | 370,17,8,49,1,18,5,720
Cinnamon Biscuit | 1 biscuit | 490,27,8,57,1,21,6,910
Cinnamon Twist | 1 twist | 380,24,7,38,1,15,3,300
Sweet Potato Pie | 1 pie | 350,20,9,41,1,18,3,100
Vanilla Milkshake | 1 regular | 620,26,16,86,0,85,12,560
Chocolate Milkshake | 1 regular | 680,26,16,101,2,97,14,650
Bo-Berry Milkshake | 1 regular | 610,26,16,83,0,82,12,610
# Sauces
BBQ Sauce | 2 oz | 100,0,0,25,1,21,0,450
Honey Mustard Sauce | 2 oz | 280,25,4,13,0,12,1,410
Housemade Ranch Sauce | 2 oz | 270,28,4.5,4,0,3,1,450`, { src: 'https://storyblok.pleinaircdn.com/f/110020/x/6c7b2a7e6a/m25-099-2025_02-nutritiongudeupdates_bobitessalad_master.pdf', dated: '2025-02' }],
  ['chilis', 'Chili’s', ['chilisgrill', 'chilisgrillbar'], `
# Burgers
Alex's Santa Fe Burger | 1 burger, no fries | 930,62,24,48,4,11,49,1290
Bacon Cheeseburger | 1 burger, no fries | 1130,79,31,44,1,10,63,1740
Bacon Rancher Burger | 1 burger, no fries | 1710,123,50,48,2,12,107,2640
Mushroom Swiss Burger | 1 burger, no fries | 1010,68,26,50,4,14,53,1030
Oldtimer Burger with Cheese | 1 burger, no fries | 850,53,23,45,2,10,49,1200
The Big QP Burger | 1 burger, no fries | 890,56,25,47,2,12,51,1680
The Big Smasher Burger | 1 burger, no fries | 950
The Double Big Smasher Burger | 1 burger, no fries | 1490
Burger Big Mouth Bites | 1 order, no fries | 1220
Veggie Santa Fe Burger | 1 burger, no fries | 640
# Chicken
Crispy Crispers, 4 count | 4 pieces, no sides or sauce | 790
Crispy Crispers, 5 count | 5 pieces, no sides or sauce | 990
Crispy Crispers, 6 count | 6 pieces, no sides or sauce | 1190
Honey Chipotle Crispy Crispers, 4 count | 4 pieces, no sides or sauce | 1040
Honey Chipotle Crispy Crispers, 5 count | 5 pieces, no sides or sauce | 1300
Honey Chipotle Crispy Crispers, 6 count | 6 pieces, no sides or sauce | 1560
Nashville Hot Crispy Crispers, 4 count | 4 pieces, no sides or sauce | 1140
Nashville Hot Crispy Crispers, 5 count | 5 pieces, no sides or sauce | 1420
Nashville Hot Crispy Crispers, 6 count | 6 pieces, no sides or sauce | 1710
# Sandwiches & wraps
Big Crispy Chicken Sandwich | 1 sandwich, no sides | 880
Buffalo Big Crispy Chicken Sandwich | 1 sandwich, no sides | 710
Deluxe Big Crispy Chicken Sandwich | 1 sandwich, no sides | 1050
Honey-Chipotle Big Crispy Chicken Sandwich | 1 sandwich, no sides | 840
Nashville Hot Big Crispy Chicken Sandwich | 1 sandwich, no sides | 950
Spicy Big Crispy Chicken Sandwich | 1 sandwich, no sides | 870
Grilled Chicken Sandwich | 1 sandwich, no sides | 740
Deluxe Grilled Chicken Sandwich | 1 sandwich, no sides | 800
# Steaks
Classic Ribeye | 1 steak, no sides | 620
Classic Sirloin, 6 oz | 1 steak, no sides | 250
Classic Sirloin, 10 oz | 1 steak, no sides | 390
Surf & Turf Ribeye | 1 plate, no sides | 690
Surf & Turf Sirloin, 10 oz | 1 plate, no sides | 450
# Main dishes
Fajitas, Grilled Chicken | no tortillas, toppings, rice or beans | 480
Fajitas, Grilled Steak | no tortillas, toppings, rice or beans | 570
Fajitas, Shrimp | no tortillas, toppings, rice or beans | 310
Fajita Trio | no tortillas, toppings, rice or beans | 590
Fajitas, Veggie | no tortillas, toppings, rice or beans | 340
Monterey Chicken | 1 order | 880
Ancho Salmon | 1 plate, as served | 590
Guiltless 6 oz Sirloin | 1 plate, as served | 300
Guiltless 10 oz Sirloin | 1 plate, as served | 450
Guiltless Grill Chicken Platter | 1 plate, as served | 350
Margarita Grilled Chicken | 1 plate, as served | 640
Quesadillas, Brisket | 1 order | 1620
Quesadillas, Chicken Bacon Ranch | 1 order | 1700
Quesadillas, Veggie | 1 order | 1390
# Pasta
Cajun Pasta with Grilled Chicken | 1 order with garlic toast | 1160
Cajun Pasta with Shrimp | 1 order with garlic toast | 1070
Smoked Cajun Pasta | 1 order with garlic toast | 1540
Ultimate Cajun Pasta | 1 order with garlic toast | 1230
Veggie Pasta | 1 order with garlic toast | 1010
# Appetizers
Bottomless Chips & Salsa | 1 order | 910
Chicken Bacon Ranch Nachos | 1 order | 2260
Fresh Guacamole & Chips | 1 order | 1150
Fried Mozzarella, 3 count | 3 pieces | 920
Fried Mozzarella, 6 count | 6 pieces | 1790
Fried Mozzarella, Honey Chipotle, 3 count | 3 pieces | 1450
Fried Mozzarella, Honey Chipotle, 6 count | 6 pieces | 2440
Fried Mozzarella, Nashville, 3 count | 3 pieces | 1460
Fried Mozzarella, Nashville, 6 count | 6 pieces | 2470
Skillet Beef Queso & Chips | 1 order | 1340
Southwest Queso & Chips | 1 order | 1360
Southwestern Eggrolls | 1 order | 1020
Texas Cheese Fries | 1 order | 1790
Texas Cheese Fries, half order | 1 half order | 1300
# Sides
Homestyle Fries | 1 side | 420
Loaded Mashed Potatoes | 1 side | 320
Mashed Potatoes | 1 side | 230
White Cheddar Mac & Cheese | 1 side | 260
Loaded Mac & Cheese | 1 side | 350
Steamed Broccoli | 1 side | 40
Asparagus | 1 side | 35
Black Beans | 1 side | 110
Mexican Rice | 1 side | 160
Bowl of Loaded Street Corn | 1 side | 350
Garlic Butter Mushrooms | 1 side | 100
# Desserts & shakes
Classic Cheesecake | 1 slice | 870
Molten Chocolate Cake | 1 cake | 1140
Skillet Chocolate Chip Cookie | 1 skillet | 1210`, { src: 'https://restaurant.nutritionix.com/chilis/landing', note: SIDES }],
  ['chipotle', 'Chipotle', ['chipotlemexicangrill'], `
# Main dishes
Chicken | 4 oz | 180
Steak | 4 oz | 150
Barbacoa | 4 oz | 170
Carnitas | 4 oz | 210
Sofritas | 4 oz | 150
# Sides
Cilantro-Lime Rice | 4 oz | 210
Pinto Beans | 4 oz | 130
Black Beans | 4 oz | 130
Fajita Veggies | 2 oz | 20
Sour Cream | 2 oz | 110
Cheese | 1 oz | 110
Romaine Lettuce | 1 oz | 5
Guacamole | 4 oz | 230
Queso Blanco | 2 oz | 120
Chips | 1 bag, serves 2 | 540
Chips & Guacamole, regular | serves 2 | 770
Chips & Queso Blanco, regular | serves 2 | 780
# Sauces
Fresh Tomato Salsa | 4 oz | 25
Roasted Chili-Corn Salsa | 4 oz | 80
Tomatillo-Green Chili Salsa | 2 oz | 15
Tomatillo-Red Chili Salsa | 2 oz | 30
Chipotle-Honey Vinaigrette | 2 oz | 220`, { src: 'https://www.chipotle.com/content/dam/chipotle/menu/nutrition/US-Nutrition-Facts-Paper-Menu-3-2025.pdf', dated: '2025-03', note: PARTS }],
  ['deltaco', 'Del Taco', [], `
# Tacos
Snack Taco, crunchy | 1 taco | 120,7,3,8,0,1,6,135
Snack Taco, soft | 1 taco | 150,6,3,14,1,1,7,330
The Del Taco, crunchy | 1 taco | 300,20,11,14,2,2,16,520
The Del Taco, soft | 1 taco | 290,17,10,16,1,2,17,610
Beer Battered Fish Taco | 1 taco | 230,9,2,28,2,1,11,930
Carne Asada Street Taco | 1 taco | 120,3.5,1.5,14,1,1,10,420
Grilled Chicken Street Taco | 1 taco | 110,3.5,0,13,0,0,9,300
Grilled Chicken Taco | 1 taco | 210,12,3,15,1,1,11,510
Chipotle Crispy Chicken Taco | 1 taco | 240,12,3.5,22,1,1,9,690
Ranch Crispy Chicken Taco | 1 taco | 240,12,4,22,1,1,9,700
Jumbo Shrimp Taco | 1 taco | 280,16,2.5,25,2,2,7,550
Crunchtada Tostada | 1 tostada | 350,14,4.5,44,9,1,13,440
# Burritos
8 Layer Veggie Burrito | 1 burrito | 540,17,7,73,9,3,18,1360
Bean & Cheese Burrito, green sauce | 1 burrito | 500,10,5,80,15,1,24,1360
Bean & Cheese Burrito, red sauce | 1 burrito | 520,10,5,79,15,1,24,1330
Del Beef Burrito | 1 burrito | 520,26,12,40,3,3,28,1290
Del Classic Chicken Burrito | 1 burrito | 560,34,7,40,0,2,24,1200
Del Combo Burrito | 1 burrito | 510,18,8,57,8,2,25,1280
Jumbo Shrimp Burrito | 1 burrito | 820,49,9,73,0,2,18,1840
Spicy Grilled Chicken Burrito | 1 burrito | 560,18,5,69,6,0,30,1700
Epic Carne Asada Cali Bacon Burrito | 1 burrito | 1050,60,22,73,4,4,51,2600
Epic Combo Beef & Bean Burrito | 1 burrito | 880,41,20,79,12,7,42,2010
Epic Chicken Cali Bacon Burrito | 1 burrito | 1020,60,18,72,4,3,46,2240
Epic Chicken Fresh Guac Burrito | 1 burrito | 740,26,5,92,11,3,39,2130
Chicken Cheddar Roller, original | 1 roller | 250,9,2.5,30,0,0,13,750
# Nachos, quesadillas & more
3 Layer Queso Nachos | 1 order | 350,15,3.5,47,8,1,11,770
Queso Loaded Nachos, beef | 1 order | 1090,55,20,110,21,8,45,2730
Queso Loaded Nachos, chicken | 1 order | 1010,47,14,109,19,6,44,2720
Queso Loaded Nachos, steak | 1 order | 1030,47,16,111,19,6,46,2960
Cheddar Quesadilla | 1 quesadilla | 480,27,16,35,1,0,22,1030
Chicken Cheddar Quesadilla | 1 quesadilla | 540,30,16,36,1,0,29,1250
Mini Cheddar Quesadilla | 1 quesadilla | 130,6,3.5,13,1,0,5,290
Spicy Jack Quesadilla | 1 quesadilla | 460,25,12,37,0,0,20,990
Spicy Jack Chicken Quesadilla | 1 quesadilla | 520,28,12,39,0,0,28,1210
# Salads & soups
Taco Salad, beef | 1 salad | 540,34,17,23,1,9,28,1320
Taco Salad, chicken | 1 salad | 420,26,10,22,1,7,26,1270
Taco Salad, steak | 1 salad | 440,26,13,23,1,7,29,1510
# Sides
Fries, small | 1 small | 160,10,1.5,17,2,0,2,190
Fries, regular | 1 regular | 320,19,3,34,4,0,4,370
Fries, large | 1 large | 410,25,4,43,5,0,5,480
Chili Cheddar Fries | 1 order | 570,35,11,42,5,1,15,920
Carne Asada Fries | 1 order | 760,56,14,45,6,1,21,1190
Queso Loaded Fries | 1 order | 660,44,16,46,6,4,21,1760
Bean & Cheese Cup | 1 cup | 300,6,3,42,14,1,17,770
Chips & Guac | 1 order | 340,22,3.5,36,5,2,5,430
Chips & Queso | 1 order | 640,40,13,59,3,3,14,1790`, { src: 'https://deltaco.com/files/pdf/2026/nutritional-03-2026.pdf', dated: '2026-02' }],
  ['fiveguys', 'Five Guys', ['5guys'], `
# Burgers
Hamburger Patty | 1 patty | 302,17,8,0,0,0,16,50
Hamburger Bun | 1 bun | 240,8,3,35,1,6,7,310
Cheese | 1 slice | 70,6,3.5,_,0,_,_,_
# Sides
Fries, little | 1 little | 526,23,4,72,8,2,8,531
Fries, regular | 1 regular | 953,41,7,131,15,4,15,962
Fries, large | 1 large | 1314,57,10,181,21,6,20,1327
# Desserts & shakes
Vanilla Shake Base (no mix-ins) | 1 shake | 524,25,16,65,0,64,10,317`, { src: 'https://www.fiveguys.com/wp-content/uploads/2025/07/five-guys-us-nutrition-allergen-guide-english-1-final.pdf', dated: '2025-07', note: PARTS }],
  ['longhorn', 'LongHorn Steakhouse', ['longhorn', 'longhorns'], `
# Steaks
Flo's Filet, 6 oz | 1 steak | 330,15,5,2,0,_,37,330
Flo's Filet, 9 oz | 1 steak | 450,19,7,3,0,1,56,480
Renegade Sirloin, 6 oz | 1 steak | 320,15,5,2,0,0,36,530
Renegade Sirloin, 8 oz | 1 steak | 390,16,6,2,0,0,51,670
Ribeye, 12 oz | 1 steak | 810,54,22,4,0,0,66,670
Outlaw Ribeye, 20 oz | 1 steak | 1250,87,38,2,0,0,94,1670
New York Strip, 12 oz | 1 steak | 630,33,13,1,1,_,72,1740
T-Bone, 18 oz | 1 steak | 1130,62,24,1,2,1,123,2030
The LongHorn, 22 oz | 1 steak | 1280,67,27,1,2,1,150,2450
Steak Tips | 1 order | 610,29,10,14,0,12,74,2490
Churrasco with Plantains | 1 order | 840,52,12,47,5,31,49,670
Chop Steak | 1 order | 640,46,21,13,3,6,44,1240
Sirloin 6 oz & Grilled Shrimp | 1 plate | 480,18,7,4,_,_,66,1490
Flo's Filet 6 oz & Lobster Tail | 1 plate | 420,18,7,2,0,_,51,920
# Main dishes
Grilled Lamb Chops | 1 order | 1120,79,39,42,6,3,63,1670
Chicken Tenders, 6 | 6 pieces | 420,22,4,19,2,_,36,680
Chicken Tenders, 9 | 9 pieces | 620,33,6,28,4,_,53,1030
Parmesan Crusted Chicken, 6 oz | 1 order | 560,34,14,12,2,2,51,1580
Parmesan Crusted Chicken, 9 oz | 1 order | 650,36,15,12,2,2,68,1860
Parmesan Crusted Chicken, 12 oz | 1 order | 1120,69,28,24,4,3,102,3160
Lemon Garlic Chicken, 6 oz | 1 order | 240,10,4,2,0,_,36,840
Lemon Garlic Chicken, 9 oz | 1 order | 330,12,4.5,2,0,_,53,1120
Baby Back Ribs, half rack | 1 half rack | 820,56,21,16,1,15,62,740
Baby Back Ribs, full rack | 1 full rack | 1270,87,33,25,2,24,96,1150
# Seafood
Redrock Grilled Shrimp, 8 count | 8 shrimp | 160,3,1.5,2,_,_,30,960
Redrock Grilled Shrimp, 12 count | 12 shrimp | 240,4.5,2.5,3,1,_,46,1440
LongHorn Salmon, 7 oz | 1 fillet | 300,16,3,2,0,1,33,310
LongHorn Salmon, 10 oz | 1 fillet | 430,23,4,3,0,2,47,440
Lobster Tail | 1 tail | 90,3,1.5,0,0,0,14,590
# Burgers
Half-Pound Cheeseburger | 1 burger | 850,51,15,45,3,5,48,1150
# Sandwiches & wraps
Blackened Chicken Sandwich | 1 sandwich | 810,48,12,47,3,7,48,1710
Crispy Buttermilk Chicken Sandwich | 1 sandwich | 1080,72,12.5,67,5,9,44,2325
# Appetizers
Texas Tonion | 1 order | 1180,69,12,126,9,9,15,2720
Tonion Dip | 1 side | 500,52,8,9,0,8,_,700
White Cheddar Stuffed Mushrooms | 1 order | 730,60,36,14,1,4,33,1570
Firecracker Chicken Wraps | 1 order | 720,42,15,62,0,0,28,2120
Wild West Shrimp | 1 order | 970,62,17,65,6,2,39,3740
Steakhouse Wings | 1 order | 460,28,7,0,_,0,53,1030
Parmesan Cheese Fries | 1 order | 2340,167,46,143,0,5,65,3630
Spicy Chicken Bites | 1 order | 740,39,7,53,0,17,43,1420
# Salads & soups
Loaded Potato Soup, cup | 1 cup | 270,19,9,16,2,2,10,670
Loaded Potato Soup, bowl | 1 bowl | 380,27,13,21,2,2,15,970
Shrimp & Lobster Chowder, cup | 1 cup | 190,11,6,17,2,4,8,570
Shrimp & Lobster Chowder, bowl | 1 bowl | 250,15,8,23,3,5,10,760
French Onion Soup, cup | 1 cup | 170,10,4.5,13,1,4,8,880
French Onion Soup, bowl | 1 bowl | 480,31,18,20,0,7,30,1830
Mixed Greens Salad | 1 side salad | 140,8,3,13,3,3,6,270
Caesar Side Salad | 1 side salad | 250,19,5,12,2,1,6,600
Grilled Chicken & Strawberry Salad | 1 salad | 530,19,7,52,7,41,43,1310
Farm Fresh Field Greens with Crispy Chicken | 1 salad | 650,35,10,41,7,6,46,1090
Farm Fresh Field Greens with Salmon | 1 salad | 530,29,9,23,5,7,43,710
7-Pepper Sirloin Salad | 1 salad | 490,26,12,22,5,5,45,1120
# Sides
Honey Glazed Carrots | 1 side | 290,14,9,39,6,29,2,790
Asparagus | 1 side | 130,7,1.5,9,5,3,8,15
Steakhouse Mac & Cheese | 1 side | 610,37,22,43,5,3,26,1210
Crispy Brussels Sprouts | 1 side | 310,23,9,27,5,17,5,590
Baked Potato, plain | 1 potato | 290,2,0,64,6,3,8,2370
Baked Potato, loaded | 1 potato | 470,20,12,65,6,4,11,2570
Sweet Potato, plain | 1 potato | 240,0,0,55,9,17,5,95
Sweet Potato, cinnamon sugar & butter | 1 potato | 380,14,9,62,9,24,5,170
Mashed Potatoes | 1 side | 340,19,10,37,4,2,5,790
Rice Pilaf | 1 side | 230,6,2,41,_,4,3,1120
Broccoli | 1 side | 90,4,1,7,4,3,4,125
French Fries | 1 side | 500,23,2,67,0,1,6,1280
Honey Wheat Bread | 1 full loaf | 480,7,1,88,2,8,16,920
# Desserts & shakes
Chocolate Stampede | 1 dessert | 2460,132,74,289,12,191,28,1040
Molten Lava Cake | 1 dessert | 1150,53,21,157,0,111,15,690
Strawberries & Cream Shortcake | 1 dessert | 640,37,14,74,2,49,7,630
Cheesecake with Strawberry | 1 dessert | 1090,70,34,94,2,72,18,860
# Sauces
Ranch | 1.5 oz | 230,25,4,2,0,1,_,380
Honey Mustard | 1.5 oz | 240,23,3,8,0,6,0,200
Blue Cheese | 1.5 oz | 180,17,3.5,3,0,2,2,390
BBQ Sauce | 1.5 oz | 110,0,0,26,0,23,0,470
# Drinks
Sweet Tea | 1 glass | 130,0,0,33,0,32,0,10
Strawberry Lemonade | 1 glass | 200,0,0,50,_,46,0,15`, { src: 'https://media.longhornsteakhouse.com/en_us/pdf/nutrition_allergen_guide.pdf', dated: '2026-11-24', note: SIDES }],
  ['olivegarden', 'Olive Garden', ['og'], `
# Appetizers
Calamari | 1 order | 670,42,3.5,48,2,3,24,1600
Fried Mozzarella | 1 order | 800,49,17,57,4,3,33,1990
Lasagna Fritta | 1 order | 1130,76,31,75,5,6,39,1800
Meatballs Parmigiana | 1 order | 1040,83,40,27,6,5,51,2800
Shrimp Fritto Misto | 1 order | 1280,79,5,101,9,9,41,5010
Spinach-Artichoke Dip | 1 order | 1160,81,21,75,7,8,33,2440
Stuffed Ziti Fritta | 1 order | 500,26,11,40,3,_,27,1040
Toasted Ravioli | 1 order | 650,31,10,69,4,5,25,1330
# Salads & soups
Breadstick | 1 breadstick | 140,2.5,0.5,25,_,1,4,460
House Salad with Italian Dressing | 1 serving | 150,10,1.5,13,2,4,3,770
House Salad, no dressing | 1 serving | 70,2,0,11,2,2,2,250
Chicken & Gnocchi Soup | 1 serving | 230,12,4.5,22,1,4,11,1290
Minestrone | 1 serving | 110,1,0,17,4,4,5,810
Pasta e Fagioli | 1 serving | 150,5,2,16,3,4,8,710
Zuppa Toscana | 1 serving | 220,15,7,15,2,2,7,790
# Pasta
Chicken Alfredo, grilled | 1 dinner | 1480,95,56,79,4,5,79,2290
Chicken Alfredo, crispy | 1 dinner | 1710,113,57,106,5,6,67,2670
Chicken Scampi | 1 dinner | 1050,45,16,106,5,8,49,2470
Chicken Tortelloni Alfredo | 1 dinner | 1980,131,76,95,5,9,112,3720
Chicken & Shrimp Carbonara | 1 dinner | 1370,91,47,75,3,10,64,2050
Cheese Ravioli with Marinara | 1 dinner | 750,38,19,63,5,8,41,2370
Cheese Ravioli with Meat Sauce | 1 dinner | 860,46,24,65,4,11,50,2190
Fettuccine Alfredo (dinner) | 1 dinner | 1220,89,55,78,3,5,27,1210
Fettuccine Alfredo (lunch) | 1 lunch | 920,67,41,58,2,3,20,910
Five Cheese Ziti al Forno (dinner) | 1 dinner | 1170,69,36,98,6,16,46,2440
Five Cheese Ziti al Forno (lunch) | 1 lunch | 630,35,18,57,4,9,24,1220
Lasagna Classico (dinner) | 1 dinner | 940,55,30,61,6,11,54,2260
Lasagna Classico (lunch) | 1 lunch | 500,30,16,33,3,7,29,1290
Ravioli Carbonara | 1 dinner | 1390,104,63,63,3,6,53,2660
Seafood Alfredo | 1 dinner | 1370,93,55,81,3,5,53,1690
Shrimp Alfredo | 1 dinner | 1390,93,55,79,4,5,60,1620
Shrimp Carbonara | 1 dinner | 1200,81,46,63,4,10,58,1710
Spaghetti with Marinara (dinner) | 1 dinner | 490,12,1,83,6,13,15,1290
Spaghetti with Marinara (lunch) | 1 lunch | 370,9,0.5,63,5,10,11,970
Spaghetti with Meat Sauce (dinner) | 1 dinner | 640,22,7,85,4,17,26,1050
Spaghetti with Meat Sauce (lunch) | 1 lunch | 480,17,5,64,3,13,19,790
Spaghetti with Meat Sauce & Meatballs | 1 dinner | 1120,62,27,92,7,17,49,2110
Spaghetti with Meat Sauce & Italian Sausage | 1 dinner | 1110,62,21,87,5,19,52,2190
Steak Gorgonzola Alfredo | 1 dinner | 1580,105,63,85,5,8,74,2750
# Main dishes
Chicken Parmigiana (dinner) | 1 dinner | 1020,51,14,80,7,13,64,3300
Chicken Parmigiana (lunch) | 1 lunch | 630,29,7,61,5,10,36,1970
Eggplant Parmigiana (dinner) | 1 dinner | 1070,58,14,108,11,20,35,2440
Eggplant Parmigiana (lunch) | 1 lunch | 660,32,7,75,7,13,21,1540
Grilled Chicken Margherita | 1 dinner | 650,39,11,15,5,5,65,2120
# Seafood
Herb-Grilled Salmon | 1 dinner | 610,45,11,9,4,3,45,1360
Shrimp Scampi (dinner) | 1 dinner | 490,18,7,52,4,5,29,1120
Shrimp Scampi (lunch) | 1 lunch | 460,18,7,52,4,5,20,1020
# Sauces
Alfredo Dipping Sauce | 1 order | 440,43,27,5,0,1,8,600
Five Cheese Marinara Dipping Sauce | 1 order | 200,17,9,9,1,5,5,650
Marinara Dipping Sauce | 1 order | 70,4.5,0,8,2,5,2,640`, { src: 'https://media.olivegarden.com/en_us/pdf/olive_garden_nutrition.pdf', dated: '2026-11-23' }],
  ['outback', 'Outback Steakhouse', ['outback'], `
# Steaks
Center-Cut Sirloin, 5 oz | 1 steak | 260,15,8,2,1,0,29,370
Center-Cut Sirloin, 6 oz | 1 steak | 330,20,11,2,2,0,35,590
Center-Cut Sirloin, 8 oz | 1 steak | 400,22,12,3,2,0,47,630
Center-Cut Sirloin, 9 oz | 1 steak | 420,21,12,4,3,0,53,1320
Center-Cut Sirloin, 12 oz | 1 steak | 500,21,12,6,4,0,70,2030
Victoria's Filet, 6 oz | 1 steak | 470,29,14,1,0,0,47,550
Victoria's Filet, 8 oz | 1 steak | 570,34,16,1,0,0,62,580
New York Strip, 12 oz | 1 steak | 880,68,29,2,1,0,61,1620
Delmonico, 15 oz | 1 steak | 1000,79,33,3,1,0,65,1600
Ribeye, 13 oz | 1 steak | 1030,83,36,3,1,0,63,1970
Bone-In Ribeye, 20 oz | 1 steak | 1300,102,43,3,1,0,87,1650
Classic Prime Rib, 10 oz | 1 serving | 950,82,34,2,1,0,47,820
Classic Prime Rib, 12 oz | 1 serving | 1140,98,41,3,1,0,57,920
Classic Prime Rib, 16 oz | 1 serving | 1520,131,54,4,1,0,76,1130
Outback Style Prime Rib, 12 oz | 1 serving | 1320,116,51,8,2,3,58,1240
Outback Style Prime Rib, 16 oz | 1 serving | 1700,148,64,9,2,3,77,1450
Teriyaki Filet Skewers | 1 order | 1100,64,29,91,6,42,41,2390
Canberra Chopped Steak | 1 order | 930,67,28,4,0,1,74,1000
# Seafood
Grilled Salmon with Remoulade | 1 order | 730,58,18,2,1,1,45,650
Toowoomba Salmon | 1 order | 970,74,31,9,1,4,66,1220
Lobster Tail, 4 oz | 1 tail | 360,24,15,3,1,1,30,650
Lobster Tails Entree | 1 order | 490,25,15,0,0,0,60,1120
# Appetizers
Bloomin' Onion | 1 whole onion | 1920,152,55,131,17,24,17,4870
Three Cheese Spinach Dip | 1 order | 680,41,16,60,5,3,21,1950
Aussie Cheese Fries | 1 order | 2860,200,78,208,22,3,80,9330
Alice Springs Chicken Quesadilla | 1 order | 1140,85,34,56,2,16,47,1910
Sydney 'Shrooms | 1 order | 1480,129,45,62,10,4,16,2600
Kookaburra Wings, mild | 10 wings | 1820,155,46,25,5,4,88,3100
Kookaburra Wings, medium | 10 wings | 1870,161,49,26,5,4,89,3510
Kookaburra Wings, hot | 10 wings | 2380,209,58,54,6,5,89,4470
Mozzarella Bloomerangs | 1 order | 920,56,28,68,5,8,35,3010
Coconut Shrimp | 6 shrimp | 970,66,35,59,1,41,34,570
# Salads & soups
House Side Salad (no dressing) | 1 side salad | 180,10,4.5,16,2,4,8,340
Caesar Side Salad | 1 side salad | 240,19,3.5,13,3,2,5,570
Blue Cheese Pecan Chopped Side Salad | 1 side salad | 440,34,10,23,4,7,12,700
Tasmanian Chili, cup | 1 cup | 200,14,6,7,2,3,12,830
Tasmanian Chili, crock | 1 crock | 370,25,10,14,3,7,23,1630
Baked Potato Soup, cup | 1 cup | 250,18,10,17,1,2,6,1450
Baked Potato Soup, bowl | 1 bowl | 450,32,18,33,2,4,9,2760
French Onion Soup | 1 bowl | 410,25,14,27,2,11,16,2520
# Sides
Table Bread with Butter | 1 loaf | 360,13,7,51,4,10,10,420
Sautéed 'Shrooms | 1 topping | 70,5,2.5,4,1,2,2,230
Grilled Onions | 1 topping | 100,4,0.5,15,3,7,2,450
# Sauces
Ranch Dressing | 1 side salad serving | 210,24,4,1,0,1,1,240`, { src: 'https://www.outback.com/nutrition', dated: '2026-09', note: SIDES }],
  ['redlobster', 'Red Lobster', ['lobster'], `
# Seafood
Admiral's Feast | 1 order | 1670,99,10,131,7,16,57,4820
Ultimate Feast | 1 order | 1280,98,49,35,3,10,52,4180
Sailor's Platter | 1 order | 1910,110,14,160,10,27,58,5240
Lobster Lover's Duo | 1 order | 600,51,24,1,1,0,25,1150
Live Maine Lobster | 1 order | 440,34,21,0,0,0,33,290
Maine Lobster Tail | 1 tail | 420,36,23,0,0,0,12,630
Snow Crab Legs, half pound | 1/2 lb | 380,34,21,1,0,0,18,1020
Snow Crab, 1 lb with potatoes | 1 order | 610,26,2,55,6,3,42,3490
Bairdi Crab with potatoes | 1 order | 650,27,2,55,6,3,50,3800
Mariner's Seafood Boil | 1 order | 600,4,1,80,9,10,60,2160
Fish & Chips | 1 order | 1520,91,10,133,12,20,37,3480
Grilled Salmon | 1 order | 510,34,6,1,0,0,47,680
Garlic Lover's Salmon | 1 order | 600,43,10,3,0,0,47,810
Salmon New Orleans | 1 order | 1170,77,17,13,0,3,103,1460
Grilled Lobster, Shrimp & Salmon | 1 order | 1180,76,20,47,2,2,76,2830
Wild-Caught Flounder | 1 order | 1170,74,9,78,2,3,44,3130
Garlic Shrimp Scampi | 1 portion | 220,18,3,3,1,1,12,970
Walt's Favorite Shrimp | 1 portion | 260,11,1,31,2,11,10,1560
Popcorn Shrimp (portion) | 1 portion | 430,26,3,33,1,11,17,940
Grilled Shrimp with Rice | 1 portion | 250,7,1,29,1,1,16,1130
# Steaks
Garlic Lover's 6 oz Filet | 1 steak | 340,22,8,3,1,1,34,960
7 oz Sirloin | 1 steak | 400,23,8,3,0,0,46,1090
Surf & Turf: Lobster & 6 oz Filet | 1 order | 770,63,31.5,4,1,1,47,1720
Surf & Turf: Lobster & 7 oz Sirloin | 1 order | 830,65,30.5,3,1,0,59,1850
# Pasta
Cajun Chicken Linguini Alfredo | 1 order | 1050,51,18,87,0,6,65,2800
Classic Chicken Linguini | 1 order | 1010,50,18,77,0,5,64,2460
Crab & Shrimp Linguini | 1 order | 1450,62,20,173,8,12,52,3590
Shrimp Linguini Alfredo | 1 order | 930,45,18,81,6,5,50,2690
Lobster & Shrimp Linguini | 1 order | 1240,74,34,85,7,5,63,3190
# Main dishes
Parmesan-Crusted Chicken | 1 order | 650,35,19,34,1,4,47,1620
Cheeseburger with Fries | 1 order | 1450,72,20,130,9,23,64,3220
Grilled Chicken Sandwich with Fries | 1 order | 1190,50,7,130,9,23,50,3020
Chicken Caesar Bowl | 1 bowl | 720,38,9,46,5,4,50,1920
Sesame-Soy Salmon Bowl | 1 bowl | 1140,61,12,86,12,27,62,2320
Southwest Shrimp Bowl | 1 bowl | 700,45,12,53,4,10,24,2320
# Appetizers
Calamari | 1 order | 1000,70,_,44,1,5,47,2070
Bacon Wrapped Scallops | 1 order | 450,37,8,9,1,6,23,1400
Crispy Dragon Shrimp | 1 order | 1010,72,9,67,4,22,25,2010
Mozzarella Cheesesticks | 1 order | 730,41,13,58,4,7,31,2130
Parrot Isle Coconut Shrimp | 1 order | 660,41,11,55,5,20,20,910
Popcorn Shrimp (starter) | 1 order | 820,51,5,55,2,12,33,1300
Seafood Stuffed Mushrooms | 1 order | 360,23,9,17,2,5,24,1000
Shrimp Cocktail | 6 shrimp | 180,4,1,10,1,9,23,1180
Signature Seaside Sampler | 1 order | 1740,107,36,140,1,20,58,3540
Lobster Flatbread | 1 order | 800,38,14,77,5,8,39,2310
Four-Cheese Flatbread | 1 order | 750,39,15,76,0,8,27,2130
Chicken Alfredo Flatbread | 1 order | 1240,68,27,87,1,9,73,3350
# Salads & soups
Clam Chowder, cup | 1 cup | 280,17,9,21,0,4,8,780
Clam Chowder, bowl | 1 bowl | 500,33,19,35,0,8,15,1490
Chicken Tortilla Soup, cup | 1 cup | 160,8,1.5,14,2,4,9,920
Chicken Tortilla Soup, bowl | 1 bowl | 250,12,1.5,22,3,7,16,1770`, { src: 'https://www.redlobster.com', dated: '2026-11-16', note: SIDES }],
  ['tacobueno', 'Taco Bueno', ['bueno'], `
# Tacos
Beef Crispy Taco | 1 taco | 196,11.9,4.8,13.6,1.8,0.9,8.6,355.3
Chicken Crispy Taco | 1 taco | 171,7.3,2.9,14.3,1.6,1.3,12.5,370.8
Steak Crispy Taco | 1 taco | 192,8.7,3.5,12.8,1.6,0.8,16,245.6
Beef Soft Taco | 1 taco | 208,11.2,4.4,17.1,1.3,1,9.9,545
Chicken Soft Taco | 1 taco | 184,6.5,2.5,17.7,1.1,1.5,13.8,560.5
Steak Soft Taco | 1 taco | 204,7.9,3.1,16.3,1.1,0.9,17.2,435.3
Beef Big Freak'n Taco | 1 taco | 411,27.8,12.3,20.5,2.7,1.9,20.2,814.3
Chicken Big Freak'n Taco | 1 taco | 362,18.5,8.5,21.7,2.3,2.7,28,845.3
Steak Big Freak'n Taco | 1 taco | 403,21.3,9.7,18.9,2.3,1.6,34.9,594.8
Beef Muchaco | 1 muchaco | 516,30.1,10.9,44.2,5.1,3.1,17.1,837.2
Chicken Muchaco | 1 muchaco | 491,25.5,8.9,44.8,4.9,3.5,21,852.7
Steak Muchaco | 1 muchaco | 512,26.9,9.5,43.4,4.9,3,24.4,727.4
Party Taco | 1 taco | 160,9.6,4,11.8,1.1,0.8,6.6,243.3
Beef Taco Rollup | 1 rollup | 177,9,3.6,16.1,0.9,0.5,7.9,447
Chicken Taco Rollup | 1 rollup | 161,5.9,2.3,16.5,0.7,0.8,10.5,458
# Burritos
Beef Bueno Burrito | 1 burrito | 631,32.1,12.1,62.5,6.5,1.8,23.8,1701.5
Chicken Bueno Burrito | 1 burrito | 598,26,9.6,63.4,6.2,2.4,29.1,1722.3
Steak Bueno Burrito | 1 burrito | 626,27.8,10.4,61.5,6.2,1.6,33.6,1555.2
Beef Big Ol' Burrito | 1 burrito | 624,33.4,13.6,53.1,4.2,3.1,28.6,1718.7
Chicken Big Ol' Burrito | 1 burrito | 566,22.6,9.1,54.5,3.7,4.1,37.8,1754.9
Steak Big Ol' Burrito | 1 burrito | 614,25.9,10.5,51.2,3.7,2.8,45.8,1462.6
Party Burrito | 1 burrito | 319,16.4,6.2,33.5,4.4,0.7,9.9,712.8
Beef Potato Burrito | 1 burrito | 304,15.9,6.2,30.2,1.8,2.2,9.5,807
Chicken Potato Burrito | 1 burrito | 288,12.8,4.9,30.6,1.7,2.5,12.2,817.3
# Nachos, quesadillas & more
MexiDips & Chips | 1 order | 1018,62.4,20.3,100.2,13.1,2.9,19.4,1189.4
Beef Mucho Nachos | 1 order | 1121,68.7,26.1,94,12.9,6.3,32.8,2646.5
Chicken Mucho Nachos | 1 order | 1088,62.5,23.5,94.8,12.6,6.9,38,2667.2
Steak Mucho Nachos | 1 order | 1116,64.4,24.3,92.9,12.6,6.1,42.6,2500.2
Cheese Quesadilla | 1 quesadilla | 795,50.2,28.4,46.8,1.8,0.9,40.4,1442.4
Beef Quesadilla | 1 quesadilla | 905,58.5,31.6,48,2.3,1.2,47.7,1824.9
Chicken Quesadilla | 1 quesadilla | 873,52.3,29,48.8,2.1,1.8,52.9,1845.6
Steak Quesadilla | 1 quesadilla | 953,56.2,30.6,47,2.2,1.1,66,1796.7
Party Quesadilla | 1 quesadilla | 398,25,14.2,23.4,0.9,0.4,20.2,721.6
Mucho Tostada | 1 tostada | 405,26.4,11.4,25.1,4.9,2.5,18,907.7
Party Tostada | 1 tostada | 354,22.2,9.5,27.2,5.8,1.4,12.7,653.2
# Main dishes
Beef Wholotta Platter | 1 platter | 2099,119.7,43,197.1,21.1,10.1,62.2,4271.8
Chicken Wholotta Platter | 1 platter | 2066,105.2,37.1,198.4,20.4,11.2,70.9,4217.6
Beef Taco Platter | 1 platter | 1204,66.9,24.1,119,13.7,3.8,35.2,1978.1
Chicken Taco Platter | 1 platter | 1167,56.9,19.9,123.7,12.8,4.7,44.4,2199.2
Beef Muchaco Platter, crispy taco | 1 platter | 1511,85.9,30.5,146,17.6,5.8,42.4,2270.5
Beef Muchaco Platter, soft taco | 1 platter | 1523,85.2,30.1,149.5,17.1,6,43.7,2459.9
Beef Bueno Chilada Platter | 1 platter | 1367,73.8,25.7,138.9,14.5,4.8,40.5,3047.5
Chicken Bueno Chilada Platter | 1 platter | 1318,64.5,21.9,140.1,14.1,5.7,48.4,3078.6
Chicken Fajita Platter | 1 platter | 1325,60.2,20.6,150,13.3,7.6,49.3,2479.8
Steak Fajita Platter | 1 platter | 1400,65.6,22.8,144.9,13.8,5.2,61.7,2142.2
# Sides
Chips with Queso, small | 1 small | 435,23.4,8.5,48.2,2.2,2.1,7.5,642.5
Chips with Queso, regular | 1 regular | 558,30.7,11.2,59.9,2.8,3.1,9.9,943.2
Chips with Guac, small | 1 small | 482,29.7,7.9,52.5,6.9,0.7,7,207
Chips with Guac, regular | 1 regular | 629,40.1,10.3,66.3,9.7,0.8,9.2,289.7
Party Beans | 6 oz | 467,32.3,12.8,30.5,9.8,0.6,14.4,907.8
Black Beans | 6 oz | 170,0,0,34,11.9,6.8,10.2,1003.6
Mexican Rice | 6 oz | 208,4.2,0.7,38.9,1.4,1.1,4.7,757.9
Cilantro Lime Rice | 6 oz | 100,0.1,0,23.1,0.5,0,2.1,1044.3
Guacamole | 3 oz | 164,16.4,2.7,8.3,5.5,0.1,2.8,157.3
Queso | 3 oz | 136,11.1,4.3,4.3,0,2.6,4.3,850.5`, { src: 'https://tacobueno.com/wp-content/uploads/2026/06/TB_2016_Nutrition_Allergen_Ingredients_v4-1.pdf' }],
  ['tacocabana', 'Taco Cabana', ['cabana', 'tacoc'], `
# Tacos
Beef Soft Taco | 1 taco | 270,14,6,22,2,1,13,680
Shredded Chicken Soft Taco | 1 taco | 240,11,5,22,1,1,13,780
Steak Fajita Soft Taco | 1 taco | 220,9,4,21,1,0,15,790
Chicken Fajita Soft Taco | 1 taco | 210,6,2,21,1,0,18,850
Mixed Fajita Soft Taco | 1 taco | 220,7,3,21,1,0,16,820
Carne Guisada Soft Taco | 1 taco | 210,8,3,20,1,0,13,660
Bean & Cheese Soft Taco | 1 taco | 300,14,7,31,4,1,10,580
Brisket Soft Taco | 1 taco | 250,10,4,30,0,9,9,1000
Beef Crispy Taco | 1 taco | 230,15,6,13,3,1,11,400
Chicken Crispy Taco | 1 taco | 210,12,4,13,1,1,12,500
Carne Asada Street Taco | 1 taco | 90,5,2,8,0,1,7,160
Steak Fajita Street Taco | 1 taco | 90,3,1,9,0,1,6,240
Chicken Fajita Street Taco | 1 taco | 80,2,0,9,0,1,7,250
Brisket Street Taco | 1 taco | 140,8,3,9,0,1,8,350
# Main dishes
Cheese Enchilada (no topping) | 1 enchilada | 320,24,10,14,1,1,13,310
Beef Enchilada (no topping) | 1 enchilada | 250,18,4,15,3,2,9,360
Chicken Enchilada (no topping) | 1 enchilada | 230,14,2,15,1,2,10,460
Tex Mex Cheese Enchilada Cabana Bowl, refried beans | 1 bowl | 1200,69,28,99,10,8,37,2350
Tex Mex Cheese Enchilada Cabana Bowl, black beans | 1 bowl | 1070,57,23,96,12,8,36,2350
Beef Double Crunch Pizza | 1 pizza | 550,38,14,37,0,2,22,950
Chicken Double Crunch Pizza | 1 pizza | 540,35,12,37,0,3,22,1040
# Breakfast
Chicken Ranchero & Cheese Tacos | 2 tacos | 550,21,9,46,0,3,42,2220
Country Sausage & Egg Tacos | 2 tacos | 410,20,7,39,0,1,17,960
# Sides
Chips & Queso | 1 order | 440,18,5,45,12,5,10,1180
Chips & Guacamole | 1 order | 450,27,6,47,16,5,7,770
Guacamole | 3 oz | 110,9,1,7,4,1,1,340
Queso | 3 oz | 110,8,5,5,0,2,5,830
Sour Cream | 3 oz | 160,15,10,3,0,3,3,40`, { src: 'https://tacocabana.com/wp-content/uploads/2022/04/TC_Nutritional_Guide.pdf', dated: '2022-04' }],
  ['tacocasa', 'Taco Casa', ['casa'], `
# Tacos
Taco | 1 taco | 210,13,7,10,1,1,14,450
Soft Taco | 1 taco | 260,14,6,15,1,1,17,750
Super Taco | 1 taco | 380,23,12,16,2,2,24,760
Taco Lite | 1 taco | 470,30,17,23,2,3,26,920
Tostada | 1 tostada | 250,14,8,22,5,1,12,650
Super Tostada | 1 tostada | 410,24,11,27,6,3,22,1160
# Burritos
Bean Burrito, mild | 1 burrito | 440,17,8,55,8,1,17,1380
Bean Burrito, spicy | 1 burrito | 440,17,8,54,7,2,17,1250
Combination Burrito, mild | 1 burrito | 480,21,10,47,5,1,25,1610
Combination Burrito, spicy | 1 burrito | 480,21,10,46,4,2,24,1470
Meat Burrito, mild | 1 burrito | 520,25,11,40,2,1,32,1830
Meat Burrito, spicy | 1 burrito | 520,25,11,39,2,2,32,1700
Super Burrito | 1 burrito | 550,26,12,50,5,3,26,1750
# Nachos, quesadillas & more
Nachos | 1 order | 1070,60,19,110,7,5,21,2190
Super Nachos | 1 order | 1380,79,29,124,11,8,37,2790
Chilada | 1 chilada | 480,28,12,30,5,1,27,1800
Chili Burger | 1 burger | 250,8,2.5,30,2,4,15,900
Super Salad | 1 salad | 890,56,34,59,8,9,35,1990
# Sides
Frijoles | 1 order | 390,19,9,38,13,1,19,1170
# Desserts & shakes
Casa Delites | 1 order | 560,32,25,61,3,25,6,520
# Drinks
Coke, small | 1 small | 150,0,0,41,0,41,0,0
Coke, medium | 1 medium | 210,0,0,57,0,57,0,5
Coke, large | 1 large | 280,0,0,78,0,78,0,5
Dr Pepper, small | 1 small | 150,0,0,41,0,41,0,55
Dr Pepper, medium | 1 medium | 210,0,0,57,0,57,0,75
Dr Pepper, large | 1 large | 290,0,0,78,0,78,0,100
Pink Lemonade, small | 1 small | 160,0,0,43,0,41,0,105
Pink Lemonade, medium | 1 medium | 220,0,0,61,0,58,0,150
Pink Lemonade, large | 1 large | 300,0,0,82,0,78,0,200`, { src: 'https://tacocasatexas.com/nutrition' }],
  ['texasroadhouse', 'Texas Roadhouse', ['texasroadhouse', 'txroadhouse', 'roadhouse'], `
# Steaks
USDA Choice Sirloin, 6 oz | 1 steak | 250,6,2.5,3,1,1,46,560
USDA Choice Sirloin, 8 oz | 1 steak | 340,8,3,5,2,2,61,740
USDA Choice Sirloin, 11 oz | 1 steak | 460,11,4.5,6,2,3,84,1020
USDA Choice Sirloin, 16 oz | 1 steak | 670,16,6,9,3,4,122,1490
Dallas Filet, 6 oz | 1 steak | 270,10,4,6,2,2,45,720
Dallas Filet, 8 oz | 1 steak | 360,13,6,8,2,2,60,960
Ft. Worth Ribeye, 12 oz | 1 steak | 960,72,30,12,4,2,78,1180
Ft. Worth Ribeye, 14 oz | 1 steak | 1120,84,35,14,4,2,90,1370
Ft. Worth Ribeye, 16 oz | 1 steak | 1280,96,40,16,5,3,103,1570
Bone-In Ribeye | 1 steak | 1480,101,44,20,4,4,143,1720
New York Strip, 8 oz thick cut | 1 steak | 420,22,9,_,_,2,57,660
New York Strip, 12 oz | 1 steak | 640,33,13,1,1,3,85,980
New York Strip, 16 oz | 1 steak | 850,44,17,2,2,3,114,1310
Porterhouse T-Bone | 1 steak | 1040,54,24,1,2,4,139,1440
Prime Rib, 12 oz | 1 serving | 950,72,31,3,2,2,74,1660
Prime Rib, 14 oz | 1 serving | 1110,84,37,3,3,2,87,1810
Prime Rib, 16 oz | 1 serving | 1260,95,42,4,3,2,99,1960
Filet Medallions with Rice | 1 order | 760,30,10,56,5,5,74,2510
Steak Kabob with Rice | 1 order | 920,41,11,78,4,24,58,2740
Road Kill | 1 order | 760,56,23,10,3,4,55,1420
6 oz Sirloin & Grilled Shrimp | 1 combo | 670,30,10,34,3,6,66,2430
6 oz Sirloin & Ribs | 1 combo | 800,45,18,9,3,5,90,1420
8 oz Sirloin & Ribs | 1 combo | 890,47,19,10,3,6,105,1600
Dallas Filet & Ribs | 1 combo | 820,49,20,12,3,5,90,1580
Grilled BBQ Chicken & Ribs | 1 combo | 890,43,17,34,4,25,91,1450
Grilled BBQ Chicken & Sirloin | 1 combo | 590,10,3.5,31,3,23,92,1150
# Main dishes
Ribs, half slab | 1 half slab | 900,63,25,9,3,6,72,1400
Ribs, full slab | 1 full slab | 1450,102,41,15,4,10,116,2260
Chicken Critters | 1 order | 480,21,4,26,3,2,45,1190
Country Fried Chicken | 1 order | 770,44,16,45,1,9,48,1460
Grilled BBQ Chicken | 1 order | 300,3.5,1,19,2,15,46,450
Herb Crusted Chicken | 1 order | 260,4,1,12,4,8,47,1210
Smothered Chicken with Cream Gravy | 1 order | 330,12,3.5,8,3,4,48,600
Smothered Chicken with Jack Cheese | 1 order | 430,20,8,8,3,4,55,780
Country Fried Sirloin | 1 order | 1170,75,22,72,2,9,52,2220
Beef Tips with Mashed Potatoes | 1 order | 960,58,19,48,6,12,61,3300
Beef Tips with Seasoned Rice | 1 order | 1060,57,16,71,5,12,63,4400
Grilled Pork Chop, single | 1 chop | 440,26,9,10,2,2,42,2430
Grilled Pork Chops, double | 2 chops | 730,38,13,13,3,2,82,4060
Pulled Pork Dinner | 1 order | 890,41,14,54,4,23,80,1130
# Seafood
Grilled Salmon, 5 oz | 1 fillet | 410,33,8,2,_,_,27,770
Grilled Salmon, 8 oz | 1 fillet | 560,42,10,2,_,_,45,950
Grilled Shrimp Dinner, 9 shrimp | 9 shrimp | 660,37,10,50,3,4,29,3880
Grilled Shrimp Dinner, 12 shrimp | 12 shrimp | 700,38,11,50,3,4,37,4520
Fried Catfish, 3 piece | 3 pieces | 990,82,13,35,_,_,30,1230
Fried Catfish, 4 piece | 4 pieces | 1170,93,15,45,1,1,40,1490
# Burgers
All-American Cheeseburger | 1 burger | 880,55,22,48,5,11,50,1970
Bacon Cheeseburger | 1 burger | 980,62,24,48,5,12,59,2410
Smokehouse Burger | 1 burger | 1080,67,28,60,6,20,58,2490
# Sandwiches & wraps
BBQ Chicken Sandwich | 1 sandwich | 640,18,5,63,6,24,55,1310
Mushroom Jack Chicken Sandwich | 1 sandwich | 710,30,11,48,6,11,63,1410
Pulled Pork Sandwich | 1 sandwich | 870,40,13,62,4,22,68,1220
# Appetizers
Cactus Blossom (no sauce) | 1 whole blossom | 2250,135,26,236,19,36,25,5000
Rattlesnake Bites (no sauce) | 1 order | 560,36,19,34,3,3,25,1430
Tater Skins | 1 order | 1320,88,49,63,7,5,63,2470
Fried Pickles (no sauce) | 1 order | 550,38,7,48,5,1,6,2580
Cheese Fries, small | 1 small | 860,44,17,90,10,2,25,3770
Cheese Fries, regular | 1 regular | 1240,65,25,126,14,2,38,5400
Boneless Buffalo Wings, mild | 1 order | 860,50,12,43,5,1,58,2830
Boneless Buffalo Wings, hot | 1 order | 760,42,11,37,12,2,60,2130
Killer Ribs | 1 order | 910,53,18,59,8,5,49,2830
Grilled Shrimp | 1 order | 370,19,6,29,1,4,20,1740
Twisted Mozzarella | 1 order | 710,39,15,64,4,6,27,2610
# Salads & soups
House Salad (no dressing) | 1 side salad | 230,16,8,9,2,4,13,290
Caesar Salad | 1 side salad | 440,43,8,9,2,2,6,450
Chicken Caesar Salad | 1 salad | 1100,89,16,20,7,5,60,1070
Chicken Critter Salad (no dressing) | 1 salad | 690,40,17,27,6,8,56,1440
Grilled Salmon Salad (no dressing) | 1 salad | 830,55,22,19,6,9,66,1310
Steakhouse Filet Salad | 1 salad | 1340,103,25,42,8,21,71,2870
Texas Red Chili, no beans, cup | 1 cup | 250,15,5,13,3,4,17,800
Texas Red Chili, no beans, bowl | 1 bowl | 500,31,13,23,5,8,33,1460
Texas Red Chili, with beans, cup | 1 cup | 210,10,4,14,4,3,16,640
Texas Red Chili, with beans, bowl | 1 bowl | 430,23,10,25,6,5,31,1180
# Sides
Fresh-Baked Bread | 1 roll | 200,8,3,28,1,4,5,200
Baked Potato | 1 potato | 380,13,5,60,6,3,7,1950
Sweet Potato | 1 potato | 350,9,3.5,62,10,19,6,105
Mashed Potatoes (no gravy) | 1 side | 260,17,6,24,2,2,3,330
Mac and Cheese | 1 side | 380,18,11,37,2,2,17,450
Seasoned Rice | 1 side | 360,15,3.5,47,2,3,6,1430
Seasoned Corn | 1 side | 190,9,2.5,29,3,6,5,550
Green Beans | 1 side | 100,3.5,1,13,2,4,6,1070
Fresh Vegetables | 1 side | 190,15,4.5,13,5,4,3,480
Applesauce | 1 side | 110,0,0,28,3,23,0,15
Sauteed Mushrooms | 1 side | 120,11,3,5,2,2,3,480
Sauteed Onions | 1 side | 150,10,2,13,2,6,2,570
# Sauces
Ranch Dressing | 2 oz | 290,31,4.5,4,0,_,_,350
Bleu Cheese Dressing | 2 oz | 280,30,5,4,0,_,2,400
Italian Dressing | 2 oz | 270,24,3.5,12,0,10,0,430
Honey Mustard Dressing | 2 oz | 320,32,4.5,11,0,8,0,280
Barbecue Sauce | 2 oz | 80,0,0,18,0,14,0,270
Brown Gravy (for potatoes) | 1 topping | 70,6,1,3,0,0,_,330
Cream Gravy (for potatoes) | 1 topping | 90,7,3.5,5,0,3,2,180`, { src: 'https://www.nutritionix.com/texas-roadhouse/menu/premium', dated: '2026-12-28', note: SIDES }],
  ['wafflehouse', 'Waffle House', ['waho'], `
# Breakfast
Classic Waffle | 1 waffle | 410,18,10,55,2,15,8,870
Scrambled Eggs | 2 eggs | 180,14,4,2,0,2,12,176
Cheese 'N Eggs | 1 order | 280,23,9,4,0,3,17,676
T-Bone & Eggs | 1 order | 600,43,15,2,0,2,49,436
Steak & Eggs | 1 order | 480,28,9,2,0,2,53,636
Country Ham & Eggs | 1 order | 370,23,7,3,0,3,37,2286
Chicken & Eggs | 1 order | 310,15,4,4,0,2,41,1106
Sausage, Egg & Cheese Hashbrown Bowl | 1 bowl | 920,61,22,63,6,3,33,1666
Chicken Sausage, Egg & Cheese Hashbrown Bowl | 1 bowl | 840,50,18,62,6,3,37,1856
Bacon, Egg & Cheese Hashbrown Bowl | 1 bowl | 795,49,19,62,6,3,32,1531
Ham, Egg & Cheese Hashbrown Bowl | 1 bowl | 800,43,16,66,6,5,41,2416
# Sides
Hashbrowns, regular | 1 regular | 190,7,3,29,3,0,3,240
Hashbrowns, large | 1 large | 380,14,5,58,6,0,6,480
Grits | 1 order | 90,3,1,16,1,0,3,300
Bacon | 3 slices | 135,12,5,0,0,0,9,375
Sausage | 2 patties | 260,24,8,1,0,0,10,510
Chicken Sausage | 1 order | 180,13,4,0,0,0,14,700
City Ham | 1 order | 100,3,1,7,0,6,14,850
Country Ham | 1 order | 190,9,3,1,0,1,25,2110
White Toast | 2 slices | 130,2,0,25,1,3,4,260
Wheat Toast | 2 slices | 120,2,0,26,4,2,6,250
Raisin Toast | 1 order | 220,3,0,42,2,16,6,280
Texas Toast | 1 slice | 100,1,0,19,1,2,3,190
Grilled Biscuit | 1 biscuit | 300,15,9,34,1,2,5,800`, { src: 'https://www.wafflehouse.com/wp-content/uploads/2026/05/Menu-Nutritionals-2026-05-05.pdf', dated: '2026-05-05' }],
];

const parse = (raw: string) => {
  const sections: Restaurant['sections'] = [];
  for (const line of raw.trim().split('\n')) {
    if (line.startsWith('# ')) { sections.push({ name: line.slice(2), items: [] }); continue; }
    const [name, serving, nums] = line.split(' | ');
    const [cal, fat, sat, carbs, fiber, sugar, protein, sodium] = nums.split(',').map((x) => (x === '_' ? undefined : +x));
    sections[sections.length - 1].items.push({ name, serving, cal, fat, sat, carbs, fiber, sugar, protein, sodium });
  }
  return sections;
};
export const RESTAURANTS: Restaurant[] = RAW.map(([id, name, aka, raw, info]) => ({ id, name, aka, ...info, sections: parse(raw) }));

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '');
// "Chili's", "chilis" and "Texas roadhouse" all find the right place
export const findRestaurant = (s: string) => { const q = plain(s); return q ? RESTAURANTS.find((r) => plain(r.name) === q || r.aka.includes(q)) : undefined; };
export const matchRestaurants = (s: string) => { const q = plain(s); return q ? RESTAURANTS.filter((r) => plain(r.name).includes(q) || r.aka.some((a) => a.startsWith(q))) : RESTAURANTS; };
