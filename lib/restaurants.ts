// Restaurant menus for the food log: popular items with approximate nutrition for a standard US order.
// Collected December 2026, mostly from CalorieDetails (USDA FoodData Central data); McDonald's mostly from a
// table of its US menu updated September 2026 (6-piece McNuggets are worked out from the 10-piece). Restaurants change recipes and menus, so these need a refresh now and then.
// To add a restaurant, copy one of the blocks below. Each line is:
//   name | serving | calories, fat, saturated fat, carbs, fiber, sugars, protein, sodium (mg)
// Lines starting with # are the menu's sections.

export type MenuItem = { name: string; serving: string; cal: number; fat: number; sat: number; unsat: number; carbs: number; fiber: number; sugar: number; protein: number; sodium: number };
export type Restaurant = { id: string; name: string; aka: string[]; note?: string; sections: { name: string; items: MenuItem[] }[] };

const RAW: [string, string, string[], string, string?][] = [
  ['mcdonalds', 'McDonald’s', ['mcd', 'mcds', 'mickeyds', 'macdonalds'], `
# Burgers
Hamburger | 1 burger | 250,9,3.5,30,1,5,12,510
Cheeseburger | 1 burger | 300,13,6,31,2,6,15,720
McDouble | 1 burger | 390,20,9,32,2,6,22,920
Double Cheeseburger | 1 burger | 440,24,11,34,2,6,25,1120
Quarter Pounder with Cheese | 1 burger | 520,26,12,42,2,10,30,1140
Big Mac | 1 burger | 580,34,11,45,3,7,25,1060
# Chicken
McChicken | 1 sandwich | 390,21,3.5,38,1,4,14,560
McCrispy | 1 sandwich | 470,20,5,46,1,9,26,1140
Deluxe McCrispy | 1 sandwich | 530,26,4,48,2,10,27,1050
Chicken McNuggets, 4 piece | 4 pieces | 170,10,1.5,10,0,0,9,340
Chicken McNuggets, 6 piece | 6 pieces | 250,14.5,2.5,15.5,0.5,0,14,510
Chicken McNuggets, 10 piece | 10 pieces | 410,24,4,26,1,0,23,850
# Sandwiches & wraps
Filet-O-Fish | 1 sandwich | 380,19,4,38,1,4,16,580
# Breakfast
Egg McMuffin | 1 sandwich | 310,13,6,30,2,3,17,770
Sausage McMuffin with Egg | 1 sandwich | 480,31,12,30,2,2,20,830
Sausage Burrito | 1 burrito | 310,17,7,25,1,2,13,800
McGriddle | 1 sandwich | 448,22,7,43,1.3,16,20,1110
Bacon, Egg & Cheese Biscuit | 1 sandwich | 460,26,13,39,2,3,17,1330
Sausage Biscuit | 1 sandwich | 460,30,13,37,2,2,11,1090
Hash Browns | 1 hash brown | 140,8,1,18,2,0,2,310
# Sides
World Famous Fries | 1 medium | 320,15,2,43,4,0,5,260
# Desserts & shakes
Oreo McFlurry | 1 regular | 510,16,8,86,0.3,71,13,253
# Drinks
Sweet Tea | 1 medium | 150,0,0,37,0,35,1,20
Caramel Frappé | 1 medium | 490,20,13,70,1,62,8,90`],
  ['subway', 'Subway', [], `
# Sandwiches & wraps
Veggie Delite | 6 inch | 220,2.5,0.5,40,4,6,10,360
Oven Roasted Turkey | 6 inch | 310,7,3,40,4,6,22,1020
Grilled Chicken | 6 inch | 330,5,1,41,5,6,28,580
Black Forest Ham | 6 inch | 350,9,3.5,43,4,6,18,990
Roast Beef | 6 inch | 350,9,3.5,42,4,7,26,990
B.L.T. | 6 inch | 370,17,9,41,5,2,16,550
Cold Cut Combo | 6 inch | 370,12,3.8,47,5,7,18,1030
Pizza Sub | 6 inch | 490,24,11,43,0,5,19,1500
Meatball Marinara | 6 inch | 520,22,9,52,4,9,21,1100
Tuna | 6 inch | 530,26,5,42,2,5,21,690
Steak & Cheese | 6 inch | 550,28,11,44,2,5,30,1530
Grilled Chicken Wrap | 1 wrap | 460,9,2,55,4,6,32,1350`, 'For a footlong, set servings to 2.'],
  ['tacobell', 'Taco Bell', ['tbell'], `
# Tacos
Crunchy Taco | 1 taco | 170,10,4,13,3,1,8,300
Crunchy Taco Supreme | 1 taco | 190,11,5,15,3,2,8,320
Soft Taco | 1 taco | 180,8,4,18,3,1,9,490
Soft Taco Supreme | 1 taco | 210,10,5,20,3,2,9,510
Nacho Cheese Doritos Locos Taco | 1 taco | 170,10,4,12,3,1,8,360
Nacho Cheese Doritos Locos Taco Supreme | 1 taco | 190,11,5,14,3,2,8,380
Spicy Potato Soft Taco | 1 taco | 240,13,3,28,2,1,5,470
Cantina Chicken Crispy Taco | 1 taco | 290,16,6,17,3,1,16,520
Double Stacked Taco | 1 taco | 320,16,5,34,4,2,11,600
Chalupa Supreme | 1 chalupa | 360,20,6,31,4,4,12,570
Black Bean Chalupa Supreme | 1 chalupa | 340,18,4,36,6,4,10,460
Cheesy Gordita Crunch | 1 item | 490,28,11,41,5,5,20,840
Doritos Cheesy Gordita Crunch | 1 item | 500,28,11,41,5,5,20,890
# Burritos
Bean Burrito | 1 burrito | 360,10,4.5,54,8,3,13,1080
Cheesy Bean and Rice Burrito | 1 burrito | 420,17,4.5,55,6,3,9,940
Chicken Enchilada Burrito | 1 burrito | 380,12,6,49,3,3,19,1150
Burrito Supreme | 1 burrito | 400,14,7,51,7,4,16,1160
Beefy 5-Layer Burrito | 1 burrito | 500,19,8,65,7,5,18,1280
Cheesy Double Beef Burrito | 1 burrito | 570,26,10,63,7,4,21,1330
Cantina Chicken Burrito | 1 burrito | 540,30,9,43,6,4,25,1170
Grilled Cheese Burrito | 1 burrito | 720,40,16,64,6,5,26,1500
Black Bean Grilled Cheese Burrito | 1 burrito | 700,37,15,69,8,5,23,1390
# Nachos, quesadillas & more
Quesadilla | 1 quesadilla | 520,26,13,41,3,3,26,1260
Cantina Chicken Quesadilla | 1 quesadilla | 570,32,16,43,4,3,29,1330
Mexican Pizza | 1 pizza | 540,30,9,48,7,4,19,1010
Veggie Mexican Pizza | 1 pizza | 470,25,7,46,6,3,14,760
Nachos BellGrande | 1 order | 740,39,6,80,13,4,17,1180
Loaded Beef Nachos | 1 order | 450,25,5,44,9,3,12,930
Cantina Chicken Bowl | 1 bowl | 490,24,7,44,11,3,25,1150
Stacker | 1 item | 400,18,9,42,4,3,17,1060
3 Cheese Chicken Flatbread Melt | 1 item | 330,15,6,29,2,4,20,760
Cheesy Roll Up | 1 item | 180,9,6,17,1,1,8,430
# Breakfast
Cheesy Toasted Breakfast Burrito | 1 burrito | 350,16,5,38,2,3,13,900
Grande Toasted Breakfast Burrito | 1 burrito | 570,30,11,51,4,3,23,1320
Breakfast Quesadilla | 1 quesadilla | 510,25,14,41,3,4,28,1310
Breakfast California Crunchwrap | 1 item | 640,38,12,53,5,3,21,1330
Hash Brown | 1 hash brown | 160,11,1,14,1,0,1,280
# Sides
Nacho Fries | 1 medium | 330,19,1.5,36,4,1,4,770
Cheesy Fiesta Potatoes | 1 order | 240,13,2,28,3,1,3,520
Cinnamon Twists | 1 order | 170,6,0.5,27,1,10,1,115`],
  ['burgerking', 'Burger King', ['bk'], `
# Burgers
Hamburger | 1 burger | 250,10,4,29,1,7,13,560
Whopper Jr. | 1 burger | 330,19,5,30,2,7,15,560
Rodeo Burger | 1 burger | 340,13,4.5,41,2,10,16,500
BBQ Bacon Whopper Jr. | 1 burger | 392,24,7,33,2.3,9,18,730
Double Cheeseburger | 1 burger | 400,21,9,32,1.4,7,24,810
Whopper | 1 burger | 670,41,12,54,3.2,13.5,31.5,1170
Whopper with Bacon | 1 burger | 750,49,13,55,3,13.5,38,1430
Impossible Whopper | 1 burger | 630,34,10,62,6,14,29,1350
Classic Melt | 1 sandwich | 600,36,16,41,3,11,30,960
Philly Melt | 1 sandwich | 590,38,16,35,2,7,28,970
# Chicken
Chicken Jr. | 1 sandwich | 440,27,5,39,2,5,13,700
Original Chicken Sandwich | 1 sandwich | 680,39,7,63,3,8,23,1380
Royal Crispy Chicken | 1 sandwich | 600,33,5,54,4,9.5,31,1330
Fiery Royal Crispy Chicken | 1 sandwich | 690,42,6.5,56,4,11,31,1460
Bacon & Swiss Royal Crispy Chicken | 1 sandwich | 740,45,11,56,4,11,39,1920
Chicken Fries | 8 pieces | 220,12,2.5,16,1,0,13,680
Chicken Nuggets | 8 pieces | 390,25,5,23,2,0,18,990
# Sandwiches & wraps
Royal Crispy Wrap | 1 wrap | 310,17,3,28,4,2,15,790
Fiery Royal Crispy Wrap | 1 wrap | 390,25,5,30,5,3,15,920
Big Fish | 1 sandwich | 570,30,5,58,3,8,19,1270
# Breakfast
Egg & Cheese Biscuit | 1 sandwich | 412,27,13,33,1,4,14,1415
Bacon, Egg & Cheese Biscuit | 1 sandwich | 450,30,14,33,1,4,17,1585
Ham, Egg & Cheese Biscuit | 1 sandwich | 452,27,13,34,1,4,21,1824
Sausage, Egg & Cheese Biscuit | 1 sandwich | 590,43,19,33,1,4,22,1795
Fully Loaded Biscuit | 1 sandwich | 640,44,20,34,1,4,31,2340
Bacon, Egg & Cheese Croissan’wich | 1 sandwich | 412,25,12,31,1,5,18,1035
Sausage, Egg & Cheese Croissan’wich | 1 sandwich | 552,38,17,31,1,5,22,1244
Double Sausage, Egg & Cheese Croissan’wich | 1 sandwich | 883,66,29,33,1,5,39,2196
Fully Loaded Croissan’wich | 1 sandwich | 715,49,22,33,1,6,35,2000
Breakfast Burrito Jr. | 1 burrito | 462,30,11,30,2,3,18,1295
Egg-Normous Burrito | 1 burrito | 830,46,17,69,4,4,35,2055
French Toast Sticks | 5 pieces | 520,19,4,79,2,33,6,350
Hash Browns | 1 medium | 540,34,7,54,5,0,4,1480
# Sides
Fries | 1 medium | 370,16,2,54,4,1,5,270
Onion Rings | 1 medium | 360,16,2.5,48,5,5,4,640
Mozzarella Fries | 8 pieces | 480,24,8,48,2,4,19,1570`],
  ['wendys', 'Wendy’s', [], `
# Burgers
Jr. Hamburger | 1 burger | 250,11,4,25,1,5,13,440
Jr. Cheeseburger Deluxe | 1 burger | 340,20,7,27,1,6,15,630
Jr. Bacon Cheeseburger | 1 burger | 370,23,8,25,1,5,18,670
Double Stack | 1 burger | 410,24,10,26,1,6,23,740
Bacon Double Stack | 1 burger | 440,26,11,26,1,6,26,870
Dave’s Single | 1 burger | 590,37,15,37,2,8,29,1050
Dave’s Double | 1 burger | 860,57,23,37,2,8,49,1250
Son of Baconator | 1 burger | 630,40,16,36,1,7,32,1260
Big Bacon Classic | 1 burger | 650,41,16,38,2,8,33,1260
# Chicken
Crispy Chicken Sandwich | 1 sandwich | 330,17,3,32,4,4,13,540
Crispy Chicken BLT | 1 sandwich | 420,23,6,35,4,5,18,880
Classic Chicken Sandwich | 1 sandwich | 490,21,3.5,49,2,5,28,1450
Spicy Chicken Sandwich | 1 sandwich | 490,20,3.5,50,3,3,28,1160
Asiago Ranch Classic Chicken Club | 1 sandwich | 620,31,8,50,2,6,36,1740
Spicy Asiago Ranch Chicken Club | 1 sandwich | 620,30,8,51,3,6,36,1510
Ghost Pepper Ranch Chicken Sandwich | 1 sandwich | 690,35,8,61,3,7,32,1650
Chicken Nuggets | 6 pieces | 270,17,3.5,14,1,0,15,570
BBQ Nuggs | 6 pieces | 330,17,3.5,29,1,14,15,810
Buffalo Nuggs | 6 pieces | 310,21,4,16,1,1,15,1500
Garlic Parm Nuggs | 6 pieces | 500,41,9,17,1,0,16,880
Spicy Ghost Pepper Nuggs | 6 pieces | 490,40,8,17,1,1,16,1130
Grilled Chicken Ranch Wrap | 1 wrap | 420,16,5,42,2,2,27,1170
# Breakfast
Breakfast Baconator | 1 sandwich | 710,48,19,37,1,7,33,1670
Egg & Cheese Biscuit | 1 sandwich | 360,23,10,27,1,2,11,970
Bacon, Egg & Cheese Biscuit | 1 sandwich | 420,27,11,28,1,3,16,1170
Sausage Biscuit | 1 sandwich | 450,33,13,27,1,3,11,950
Sausage, Egg & Cheese Biscuit | 1 sandwich | 580,43,17,28,1,3,19,1290
Honey Buddy Chicken Biscuit | 1 sandwich | 470,29,9,41,4,8,12,970
Bacon, Egg & Cheese English Muffin | 1 sandwich | 380,20,7,30,1,4,17,820
Sausage, Egg & Cheese English Muffin | 1 sandwich | 540,37,13,31,1,5,20,930
Bacon, Egg & Swiss Croissant | 1 sandwich | 430,23,11,35,0,7,18,840
Sausage, Egg & Swiss Croissant | 1 sandwich | 590,40,16,35,0,7,21,960
Maple Bacon Chicken Croissant | 1 sandwich | 550,30,11,49,3,13,19,920
Breakfast Burrito with Bacon | 1 burrito | 720,41,16,54,2,4,32,2220
Breakfast Burrito with Sausage | 1 burrito | 830,53,20,54,3,4,31,2130
French Toast Sticks | 4 pieces | 460,18,4,63,1,21,10,380
# Salads & soups
Chili | 1 order | 240,11,4.5,22,6,6,16,910
Parmesan Caesar Salad | 1 salad | 530,37,10.5,15,4,4,33,1340
Apple Pecan Salad | 1 salad | 540,27,10,44,6,34,31,1360
Cobb Salad | 1 salad | 670,49,12.5,18,3,5,37,1270
Taco Salad | 1 salad | 690,34,13,68,12,16,30,1870
# Sides
Fries | 1 medium | 350,16,2.5,47,4,0,5,550
Baconator Fries | 1 order | 460,26,9,43,3,1,14,1030
Chili Cheese Fries | 1 order | 520,27,9,53,6,3,17,1270
Sour Cream & Chive Baked Potato | 1 potato | 310,2.5,1.5,63,7,4,8,55
Bacon Cheese Baked Potato | 1 potato | 440,13,6,64,7,4,17,600
Chili & Cheese Baked Potato | 1 potato | 500,14,7,74,9,7,20,840
# Desserts & shakes
Classic Chocolate Frosty | 1 medium | 390,11,7,61,1,52,12,230`],
  ['chickfila', 'Chick-fil-A', ['cfa', 'chickfilet'], `
# Chicken
Chicken Sandwich | 1 sandwich | 440,17,4,41,1,6,29,1400
Chicken Deluxe Sandwich | 1 sandwich | 500,22,5,44,2,8,29,1460
Spicy Chicken Sandwich | 1 sandwich | 450,19,4,41,1,6,28,1230
Spicy Deluxe Sandwich | 1 sandwich | 550,26,6,46,2,8,29,1380
Grilled Chicken Sandwich | 1 sandwich | 320,6,2,38,3,8,28,800
Grilled Chicken Club Sandwich | 1 sandwich | 520,22,8,45,2,9,38,1240
Honey Pepper Pimento Chicken Sandwich | 1 sandwich | 510,22,7,50,2,18,30,1290
Smokehouse BBQ Bacon Sandwich | 1 sandwich | 550,24,8,48,2,15,34,1490
Pretzel Cheddar Club Sandwich | 1 sandwich | 600,27,10,52,2,8,36,1590
Chicken Nuggets, 8 count | 8 pieces | 250,11,3,11,0,1,27,620
Chicken Nuggets, 12 count | 12 pieces | 380,17,4,17,0,1,40,950
Grilled Nuggets, 8 count | 8 pieces | 130,3,1,1,0,0,25,440
Grilled Nuggets, 12 count | 12 pieces | 200,5,1,2,0,0,38,660
Chick-n-Strips, 3 count | 3 strips | 310,14,3,22,0,0,26,780
Chick-n-Strips, 4 count | 4 strips | 410,18,4,29,1,0,35,1040
Grilled Chicken Cool Wrap | 1 wrap | 350,13,6,29,12,4,42,1010
# Breakfast
Chicken Biscuit | 1 biscuit | 460,22,8,48,1,5,21,1240
Spicy Chicken Biscuit | 1 biscuit | 450,21,8,48,1,5,19,1130
Chicken, Egg & Cheese Biscuit | 1 biscuit | 530,28,12,42,1,5,28,1430
Bacon, Egg & Cheese Biscuit | 1 biscuit | 420,23,10,33,1,4,19,1110
Sausage, Egg & Cheese Biscuit | 1 biscuit | 620,42,18,38,2,4,22,1510
Chicken, Egg & Cheese Muffin | 1 sandwich | 410,18,6,36,1,4,27,1320
Egg White Grill | 1 sandwich | 290,7,4,30,1,5,27,970
Chick-n-Minis, 4 count | 4 pieces | 360,13,4,41,2,8,20,1060
Hash Brown Scramble Bowl | 1 bowl | 430,22,8,33,2,2,26,1070
Hash Brown Scramble Burrito | 1 burrito | 650,35,13,46,3,2,36,1360
Hash Browns | 1 order | 270,18,2.5,23,3,0,3,440
# Salads & soups
Cobb Salad with Grilled Nuggets | 1 salad | 290,14,6,12,4,5,30,940
Market Salad with Grilled Chicken | 1 salad | 320,12,5,26,5,17,28,770
Spicy Southwest Salad | 1 salad | 520,27,7,45,9,12,26,1070
Side Salad | 1 salad | 160,13,2,10,2,4,3,280
Chicken Noodle Soup, cup | 1 cup | 120,3,1,16,1,2,10,1090
Chicken Noodle Soup, bowl | 1 bowl | 230,5,2,27,2,3,17,1790
# Sides
Waffle Fries, medium | 1 medium | 420,20,4,55,5,0,5,390
Waffle Fries, large | 1 large | 550,26,5,73,7,0,7,510
Mac & Cheese | 1 medium | 450,22,12,48,2,8,16,1000
Fruit Cup | 1 small | 50,0,0,13,1,10,1,0
Kale Crunch Side | 1 order | 120,8,1,11,2,6,2,150
Yogurt Parfait with Granola | 1 parfait | 280,5,2,49,2,34,12,70
# Desserts & shakes
Vanilla Milkshake | 1 small | 520,15,9,85,0,73,13,290
Chocolate Milkshake | 1 small | 590,16,10,99,1,82,13,430
Strawberry Milkshake | 1 small | 620,15,9,105,0,90,12,310
Chocolate Chunk Cookie | 1 cookie | 350,17,9,49,2,31,4,310
Chocolate Fudge Brownie | 1 brownie | 370,19,8,50,3,37,4,210
# Drinks
Sweet Tea | 1 small | 100,0,0,26,0,26,0,10
Lemonade | 1 small | 160,0,0,41,0,39,0,15
Frosted Coffee | 1 small | 260,8,5,41,0,38,7,135
Frosted Lemonade | 1 small | 320,8,5,56,0,50,7,125
# Sauces
Chick-fil-A Sauce | 1 packet | 140,13,2,6,0,5,0,140
Polynesian Sauce | 1 packet | 110,6,1,13,0,12,0,210
Honey Mustard Sauce | 1 packet | 50,0,0,11,0,10,0,170
Barbecue Sauce | 1 packet | 45,0,0,11,0,9,0,180`],
  ['kfc', 'KFC', ['kentuckyfriedchicken'], `
# Chicken
Original Recipe Drumstick | 1 piece | 130,8,2,4,0,0,11,380
Original Recipe Wing | 1 piece | 130,8,2,5,0,0,9,380
Original Recipe Thigh | 1 piece | 280,19,4,8,0,0,18,710
Original Recipe Breast | 1 piece | 390,21,5,11,0,0,39,1010
Extra Crispy Drumstick | 1 piece | 190,12,2,10,0,0,12,440
Extra Crispy Thigh | 1 piece | 370,27,5,12,0,0,19,700
Extra Crispy Breast | 1 piece | 530,35,6,20,0,0,34,1060
Kentucky Grilled Thigh | 1 piece | 150,8,2,1,0,0,20,530
Kentucky Grilled Breast | 1 piece | 210,7,2,0,0,0,38,710
Chicken Nuggets, 6 piece | 6 pieces | 210,12,2,12,0,0,16,580
Chicken Nuggets, 12 piece | 12 pieces | 420,23,4,24,0,0,31,1160
Chicken Strips, 3 piece | 3 pieces | 330,16,3,19,0,1,27,1060
Popcorn Nuggets | 1 large | 570,34,5,42,1,0,24,1230
Famous Bowl | 1 bowl | 590,23,5,70,5,4,31,2160
Pot Pie | 1 pot pie | 720,40,14,66,3,4,26,1590
# Sandwiches & wraps
Classic Chicken Sandwich | 1 sandwich | 650,35,6,49,2,6,34,1320
Spicy Chicken Sandwich | 1 sandwich | 650,35,6,49,2,6,34,1340
Georgia Gold Chicken Sandwich | 1 sandwich | 560,25,4,56,2,14,30,1480
Spicy Slaw Chicken Sandwich | 1 sandwich | 610,28,5,59,3,10,31,1590
Chicken Little | 1 sandwich | 330,18,3,27,1,3,17,680
# Sides
Biscuit | 1 biscuit | 180,8,4,24,1,3,4,640
Mashed Potatoes with Gravy | 1 order | 160,5,1,23,2,2,3,570
Mac & Cheese | 1 order | 210,9,4,27,1,3,8,680
Coleslaw | 1 order | 170,9,1,21,2,15,1,180
Green Beans | 1 order | 25,0,0,5,2,2,1,260
Corn on the Cob | 1 ear | 90,2,0,18,2,4,3,0
Secret Recipe Fries | 1 medium | 320,15,3,43,3,0,4,840
# Desserts & shakes
Chocolate Chip Cake | 1 slice | 320,15,7,44,1,28,4,210
Chocolate Parfait | 1 parfait | 280,7,4,50,1,36,5,290
# Drinks
Lemonade | 1 medium | 200,0,0,52,0,50,0,30
Sweet Lightning Lemonade | 1 medium | 230,0,0,58,0,55,0,35
# Sauces
Honey BBQ Sauce | 1 packet | 45,0,0,11,0,9,0,170
Ranch Sauce | 1 packet | 110,11,2,2,0,1,1,220`],
  ['popeyes', 'Popeyes', [], `
# Chicken
Classic Chicken Sandwich | 1 sandwich | 700,42,8,50,2,8,28,1440
Spicy Chicken Sandwich | 1 sandwich | 700,42,8,50,2,8,28,1440
Chicken Wing | 1 piece | 150,10,3,6,0,0,9,280
Chicken Leg | 1 piece | 160,9,2,5,0,0,14,420
Chicken Thigh | 1 piece | 280,17,5,9,0,0,18,520
Chicken Breast | 1 piece | 420,27,7,14,0,0,28,740
Blackened Chicken Tenders, 3 piece | 3 pieces | 170,2,0,3,1,0,27,860
Classic Chicken Tenders, 5 piece | 5 pieces | 770,33,6,58,2,0,63,1640
Boneless Wings, 6 piece | 6 pieces | 480,34,6,23,0,0,27,770
Bone-In Wings, 6 piece | 6 pieces | 680,46,10,17,0,0,45,1070
Popcorn Shrimp | 1 regular | 390,25,4,30,1,1,16,1390
# Sides
Buttermilk Biscuit | 1 biscuit | 260,14,4,30,1,2,4,550
Cajun Fries | 1 regular | 260,12,3,36,3,0,4,610
Red Beans & Rice | 1 regular | 230,13,4,22,4,2,8,700
Mashed Potatoes with Gravy | 1 regular | 110,3,1,19,1,1,2,520
Mac & Cheese | 1 regular | 220,11,5,22,1,4,9,630
Coleslaw | 1 regular | 260,23,4,12,2,10,1,230
Green Beans | 1 regular | 60,3,1,8,2,3,2,380
Corn on the Cob | 1 ear | 100,1,0,22,2,4,3,0
# Desserts & shakes
Apple Turnover | 1 turnover | 250,11,5,35,2,12,3,200
# Drinks
Lemonade | 1 large | 160,0,0,44,0,42,0,60
Strawberry Lemonade | 1 large | 200,0,0,53,0,50,0,60
Cane Sweet Iced Tea | 1 large | 170,0,0,43,0,43,0,20
# Sauces
Bayou Buffalo Sauce | 1 packet | 90,8,1,4,0,3,0,430
Mardi Gras Mustard Sauce | 1 packet | 130,13,2,3,0,2,1,250
Blackened Ranch Sauce | 1 packet | 200,21,3,2,0,1,1,360`],
  ['sonic', 'Sonic', ['sonicdrivein'], `
# Burgers
Sonic Burger | 1 burger | 540,27,10,53,2,10,27,1150
Cheeseburger | 1 burger | 590,30,12,54,2,11,30,1280
Bacon Cheeseburger | 1 burger | 670,37,15,54,2,11,35,1600
Bacon Double Cheeseburger Toaster | 1 burger | 700,38,17,52,2,10,39,1630
Quarter Pound Double Stack Cheeseburger | 1 burger | 760,42,18,55,2,12,42,1430
SuperSonic Double Cheeseburger | 1 burger | 840,50,22,56,2,12,48,1730
# Chicken
Crispy Chicken Tenders, 3 piece | 3 pieces | 370,20,4,24,1,1,24,1010
Grilled Chicken Sandwich | 1 sandwich | 380,12,3,42,2,7,28,870
Classic Chicken Sandwich | 1 sandwich | 510,24,4,52,2,7,25,1070
Jumbo Popcorn Chicken | 1 medium | 400,22,4,34,1,1,20,990
# Sandwiches & wraps
Hot Dog | 1 hot dog | 270,15,6,24,1,5,11,710
Chili Cheese Coney | 1 hot dog | 370,21,9,29,2,5,17,1090
Footlong Chili Cheese Coney | 1 hot dog | 550,31,13,43,3,7,25,1730
Corn Dog | 1 corn dog | 210,10,3,22,1,6,7,510
Grilled Cheese | 1 sandwich | 380,20,9,39,1,5,12,780
# Breakfast
Breakfast Burrito, Sausage | 1 burrito | 620,37,13,39,1,1,25,1480
Ultimate Meat & Cheese Burrito | 1 burrito | 560,30,12,38,1,1,29,1640
SuperSonic Breakfast Burrito | 1 burrito | 730,44,16,46,2,2,38,1680
Breakfast Toaster, Sausage | 1 sandwich | 640,35,13,52,2,7,28,1470
French Toast Sticks | 4 pieces | 500,31,5,49,2,9,7,490
# Sides
Tots | 1 medium | 280,15,3,33,3,0,4,410
Chili Cheese Tots | 1 medium | 380,21,7,40,3,1,10,1140
Chili Cheese Fries | 1 medium | 390,21,7,41,3,1,10,1100
Onion Rings | 1 medium | 350,19,4,42,2,4,5,580
Mozzarella Sticks | 4 pieces | 430,24,10,37,1,3,17,860
Pickle Fries | 1 medium | 310,18,4,31,1,2,5,1170
Cheddar Peppers | 1 order | 290,18,7,24,1,1,9,830
Pretzel Twist | 1 pretzel | 340,9,2,57,2,4,8,780
Apple Slices | 1 order | 35,0,0,9,1,7,0,0
# Desserts & shakes
Vanilla Cone | 1 cone | 300,10,6,48,0,38,6,140
Hot Fudge Sundae | 1 sundae | 320,9,5,56,1,47,6,180
Cinnasnacks | 1 order | 420,18,4,60,2,29,6,350
Oreo Blast | 1 medium | 660,24,13,103,1,78,13,420
Reese’s Blast | 1 medium | 720,28,14,107,2,81,15,500
Vanilla Shake | 1 medium | 710,21,13,117,0,105,12,330
Strawberry Shake | 1 medium | 730,21,13,124,0,111,11,310
Chocolate Shake | 1 medium | 780,22,14,135,1,120,12,420
Strawberry Cheesecake Shake | 1 medium | 860,26,16,148,0,135,11,430
# Drinks
Limeade | 1 medium | 170,0,0,45,0,43,0,40
Cherry Limeade | 1 medium | 200,0,0,53,0,50,0,45
Ocean Water | 1 medium | 220,0,0,60,0,59,0,80
Frozen Lemonade | 1 medium | 250,0,0,66,0,64,0,60
Strawberry Real Fruit Slush | 1 medium | 360,0,0,95,1,87,0,60
Sweet Tea | 1 large | 160,0,0,42,0,42,0,40`],
  ['starbucks', 'Starbucks', ['sbux'], `
# Drinks
Caffè Americano | Grande, 16 oz | 15,0,0,2,0,0,1,10
Cappuccino | Grande, 16 oz | 140,5,3,14,0,12,9,120
Flat White | Grande, 16 oz | 220,11,7,18,0,17,12,150
Honey Almond Flat White | Grande, 16 oz | 170,5,0,30,1,24,3,135
Caramel Macchiato | Grande, 16 oz | 250,7,4.5,35,0,33,10,150
Blonde Vanilla Latte | Grande, 16 oz | 250,6,3.5,37,0,35,12,150
Dolce Latte | Grande, 16 oz | 340,14,9,43,0,40,12,160
White Chocolate Mocha | Grande, 16 oz | 390,17,11,47,0,46,13,220
Chai Latte | Grande, 16 oz | 240,4,2,44,0,42,7,110
Iced Matcha Latte | Grande, 16 oz | 200,5,3,29,1,28,9,120
Iced Brown Sugar Oatmilk Shaken Espresso | Grande, 16 oz | 120,3,0,22,1,12,2,115
Iced Hazelnut Oatmilk Shaken Espresso | Grande, 16 oz | 196,4.5,0,37,1,16,2,60
Vanilla Sweet Cream Cold Brew | Grande, 16 oz | 110,5,3.5,14,0,14,1,20
Vanilla Sweet Cream Nitro Cold Brew | Grande, 16 oz | 70,5,3.5,4,0,4,1,20
Salted Caramel Cream Cold Brew | Grande, 16 oz | 240,14,9,26,0,26,2,350
Mango Dragonfruit Refresher | Grande, 16 oz | 90,0,0,22,0,19,0,15
Strawberry Açaí Refresher | Grande, 16 oz | 100,0,0,23,1,21,0,15
Pineapple Passionfruit Refresher | Grande, 16 oz | 100,0,0,23,0,19,0,15
Caramel Frappuccino | Grande, 16 oz | 380,16,10,55,0,54,4,230
Mocha Frappuccino | Grande, 16 oz | 360,13,8.1,47,1.1,23,13,205
Java Chip Frappuccino | Grande, 16 oz | 440,19,12,64,2,59,6,260
Caramel Ribbon Crunch Frappuccino | Grande, 16 oz | 470,22,14,65,0,60,5,280
Mocha Cookie Crumble Frappuccino | Grande, 16 oz | 480,24,15,62,2,55,6,270
# Breakfast
Egg White & Roasted Red Pepper Egg Bites | 1 order | 170,8,5,11,0,3,12,470
Kale & Mushroom Egg Bites | 1 order | 230,14,9,11,2,1,15,340
Bacon & Gruyère Egg Bites | 1 order | 300,20,12,9,0,2,19,680
Turkey Bacon, Cheddar & Egg White Sandwich | 1 sandwich | 230,5,2.5,28,3,2,17,560
Bacon, Gouda & Egg Sandwich | 1 sandwich | 360,18,7,35,1,2,19,720
Egg, Pesto & Mozzarella Sandwich | 1 sandwich | 390,16,6,36,2,1,21,790
Impossible Breakfast Sandwich | 1 sandwich | 420,22,8,36,3,4,21,800
Chicken, Maple Butter & Egg Sandwich | 1 sandwich | 450,24,8,42,1,6,17,1040
Sausage, Cheddar & Egg Sandwich | 1 sandwich | 480,29,10,34,1,2,18,890
Double-Smoked Bacon, Cheddar & Egg Sandwich | 1 sandwich | 500,27,13,43,2,8,21,960
Spinach, Feta & Egg White Wrap | 1 wrap | 290,8,3.5,34,3,5,20,840
Bacon, Sausage & Egg Wrap | 1 wrap | 640,33,13,57,2,2,28,1050
# Sandwiches & wraps
Tomato & Mozzarella on Focaccia | 1 sandwich | 360,12,4.5,47,1,2,15,590
Ham & Swiss on Baguette | 1 sandwich | 500,24,10,43,2,1,25,1250
Crispy Grilled Cheese on Sourdough | 1 sandwich | 520,27,16,48,3,1,21,1050
Turkey, Provolone & Pesto on Ciabatta | 1 sandwich | 520,19,6,53,3,3,32,1190
Eggs & Cheddar Protein Box | 1 box | 460,24,7,40,5,21,22,450
Cheese & Fruit Protein Box | 1 box | 470,28,16,37,3,17,20,770
Cheddar & Uncured Salami Protein Box | 1 box | 470,31,11,31,3,14,20,810
Cheese Trio Protein Box | 1 box | 520,24,14,59,5,40,20,710
PB&J Protein Box | 1 box | 520,27,8,53,4,29,19,640
Eggs & Gouda Protein Box | 1 box | 530,28,10,30,5,23,26,790
# Desserts & shakes
Birthday Cake Pop | 1 cake pop | 160,8,4.5,21,0,16,2,95
Chocolate Cake Pop | 1 cake pop | 150,8,5,21,1,16,2,60
Cookies & Cream Cake Pop | 1 cake pop | 140,7,4,20,0,15,1,70
Cinnamon Coffee Cake | 1 slice | 380,15,8,57,1,35,4,270
Banana Walnut & Pecan Loaf | 1 slice | 410,20,3,50,2,28,6,320
Iced Lemon Loaf | 1 slice | 450,19,9,64,1,39,6,300`],
  ['arbys', 'Arby’s', [], `
# Sandwiches & wraps
Classic Roast Beef | 1 sandwich | 360,14,5,38,2,7,23,1280
Roast Beef, mid | 1 sandwich | 415,16,6,41,2,7,27,1290
Roast Beef, large | 1 sandwich | 550,22,9,44,3,8,40,1680
Half Pound Roast Beef | 1 sandwich | 650,35,13,35,3,6,47,1740
Beef ’n Cheddar Classic | 1 sandwich | 450,20,6,40,2,10,26,1310
Beef ’n Cheddar, mid | 1 sandwich | 530,24,8,48,2,12,31,1530
French Dip & Swiss | 1 sandwich | 590,26,11,46,2,4,42,2200
Reuben | 1 sandwich | 610,32,12,47,2,6,35,1920
Smokehouse Brisket | 1 sandwich | 650,32,12,55,2,14,34,1690
Smokehouse Turkey | 1 sandwich | 560,22,8,58,3,8,33,1970
Brisket Bacon Flatbread | 1 flatbread | 590,28,11,52,2,8,31,1540
Roast Beef Gyro | 1 gyro | 490,23,8,45,3,5,27,1410
Turkey Gyro | 1 gyro | 470,22,8,45,3,5,26,1370
Greek Chicken Wrap | 1 wrap | 560,26,8,51,3,4,32,1360
Roast Turkey Ranch & Bacon | 1 sandwich | 800,37,11,72,5,10,47,2380
Pecan Chicken Salad Sandwich | 1 sandwich | 769,42,8,68,4,24,30,1040
Crispy Fish Sandwich | 1 sandwich | 590,29,7,59,2,7,25,1060
# Chicken
Classic Crispy Chicken Sandwich | 1 sandwich | 570,27,5,55,2,6,27,1280
Spicy Deluxe Crispy Chicken Sandwich | 1 sandwich | 600,29,6,56,2,7,28,1480
# Breakfast
Cheddar Biscuit | 1 biscuit | 340,18,8,39,1,4,7,790
Bacon, Egg & Cheese Biscuit | 1 biscuit | 440,26,11,33,1,4,20,1270
Sausage Gravy Biscuit | 1 biscuit | 480,27,11,44,1,5,14,1390
# Salads & soups
Roast Chicken Salad | 1 salad | 210,8,4,16,3,5,22,870
# Sides
Curly Fries, small | 1 small | 320,15,3,44,4,0,5,940
Curly Fries, medium | 1 medium | 430,20,4,57,5,0,6,1200
Loaded Curly Fries | 1 order | 650,35,10,68,6,1,14,1900
Crinkle Fries | 1 medium | 360,16,3,50,4,0,5,670
Mozzarella Sticks | 4 pieces | 440,22,9,46,2,3,17,870
Jalapeño Bites | 5 pieces | 270,14,6,29,1,3,9,650
# Desserts & shakes
Apple Turnover | 1 turnover | 250,10,4,37,1,15,3,200
Cherry Turnover | 1 turnover | 250,10,4,37,1,16,3,200
Vanilla Shake | 1 small | 400,11,8,66,0,55,12,290
Chocolate Shake | 1 small | 430,12,8,72,1,61,12,290
Jamocha Shake | 1 small | 430,11,8,73,0,62,12,300
# Sauces
Horsey Sauce | 1 packet | 60,5,1,3,0,2,0,150`],
  ['dairyqueen', 'Dairy Queen', ['dq'], `
# Burgers
Classic Double Burger | 1 burger | 440,22,10,37,2,9,28,870
Classic Double Cheeseburger | 1 burger | 540,30,14,38,2,10,33,1020
FlameThrower Burger | 1 burger | 610,35,14,40,2,9,33,1290
Bacon Double Cheeseburger | 1 burger | 620,36,16,38,2,10,38,1280
# Chicken
Grilled Chicken Sandwich | 1 sandwich | 360,12,3,37,2,8,28,960
Crispy Chicken Sandwich | 1 sandwich | 500,23,5,50,2,7,26,990
Chicken Strip Basket, 4 piece | 1 basket with fries | 1000,44,9,102,5,4,50,2040
Chicken Quesadilla Basket | 1 basket | 840,36,13,85,4,5,45,1760
# Sandwiches & wraps
Hot Dog | 1 hot dog | 340,19,7,28,1,6,14,870
# Sides
French Fries | 1 medium | 400,17,4,56,4,0,5,520
Onion Rings | 1 medium | 360,16,3,48,2,5,5,480
# Desserts & shakes
Vanilla Cone | 1 medium | 330,8,5,53,0,42,9,140
Chocolate Cone | 1 medium | 340,9,5,55,1,44,9,160
Chocolate Dipped Cone | 1 medium | 440,18,14,62,1,53,9,180
Dilly Bar | 1 bar | 210,12,9,24,0,18,3,75
Oreo Blizzard | 1 medium | 660,22,12,101,1,73,14,500
Reese’s Blizzard | 1 medium | 730,29,14,103,2,78,17,510
Cookie Dough Blizzard | 1 medium | 750,26,14,114,1,81,14,520
Brownie Batter Blizzard | 1 medium | 720,25,13,110,1,79,15,480
Banana Split | 1 banana split | 460,11,7,82,2,72,8,150
Hot Fudge Brownie Delight | 1 order | 710,28,15,104,2,73,11,390
Vanilla Shake | 1 medium | 530,14,9,87,0,78,13,240
Strawberry Shake | 1 medium | 540,14,9,90,0,80,12,250
Chocolate Shake | 1 medium | 580,14,9,98,2,88,13,310
# Drinks
Misty Slush | 1 medium | 290,0,0,74,0,72,0,55`],
  ['whataburger', 'Whataburger', [], `
# Burgers
Whataburger | 1 burger | 590,26,9,58,3,11,29,1290
Whataburger Jr. | 1 burger | 340,13,5,40,2,7,16,790
Double Meat Whataburger | 1 burger | 850,45,17,60,3,12,51,1730
Triple Meat Whataburger | 1 burger | 1070,63,25,61,3,12,72,2150
Bacon & Cheese Whataburger | 1 burger | 760,37,14,61,3,12,40,1780
Jalapeño & Cheese Whataburger | 1 burger | 620,29,11,59,3,11,32,1580
Mushroom Swiss Burger | 1 burger | 680,35,14,57,3,10,35,1220
Avocado Bacon Burger | 1 burger | 790,44,15,62,5,11,38,1660
Patty Melt | 1 sandwich | 720,40,18,52,2,7,37,1510
# Chicken
Grilled Chicken Sandwich | 1 sandwich | 470,15,3,49,2,8,33,1370
Crispy Chicken Sandwich | 1 sandwich | 550,24,5,57,2,7,26,1310
Spicy Chicken Sandwich | 1 sandwich | 550,24,5,57,2,7,26,1450
Whatachick’n Strips, 3 piece | 3 strips | 490,25,5,39,1,1,30,1650
Whatachick’n Strips, 4 piece | 4 strips | 660,33,7,53,1,1,40,2200
Whatachick’n Bites | 1 medium | 320,18,4,24,1,1,18,780
# Breakfast
Honey Butter Chicken Biscuit | 1 biscuit | 570,27,10,63,1,19,20,1310
Bacon, Egg & Cheese Biscuit | 1 biscuit | 480,27,12,38,1,5,22,1280
Sausage Biscuit | 1 biscuit | 520,31,12,46,1,5,15,1340
Taquito with Cheese | 1 taquito | 380,22,9,29,1,2,16,830
Breakfast Burger with Egg | 1 burger | 590,27,10,57,3,10,30,1270
Breakfast Bowl | 1 bowl | 660,39,16,35,2,3,40,1540
Pancake Platter | 1 platter | 945,33,13,141,4,42,30,2440
Hash Brown Sticks | 1 order | 190,10,2,22,2,0,3,360
Cinnamon Roll | 1 roll | 590,22,8,90,2,41,9,870
# Sides
French Fries, small | 1 small | 300,14,3,38,3,0,4,350
French Fries, medium | 1 medium | 380,18,4,49,4,0,5,450
Onion Rings | 1 medium | 390,21,4,46,2,4,5,590
Apple Slices | 1 order | 30,0,0,8,1,6,0,0
# Desserts & shakes
Vanilla Shake | 1 medium | 610,17,11,99,0,88,14,280
Strawberry Shake | 1 medium | 630,16,10,109,0,97,13,250
Chocolate Shake | 1 medium | 670,17,11,114,1,100,14,350
# Sauces
Spicy Ketchup | 1 packet | 25,0,0,6,0,5,0,160
Jalapeño Ranch | 1 order | 160,16,3,3,0,2,1,300`],
  ['chipotle', 'Chipotle', [], `
# Main dishes
Chicken Burrito Bowl | 1 bowl | 765,30,16,69,9,5,52,1640
Steak Burrito Bowl | 1 bowl | 735,29,15,70,10,5,41,1660
Barbacoa Burrito Bowl | 1 bowl | 755,30,15,71,10,5,44,1860
Carnitas Burrito Bowl | 1 bowl | 765,32,17,70,10,5,42,1720
Cheese Quesadilla | 1 quesadilla | 880,55,19,61,9,1,28,1540
# Sides
Chips | 1 order | 540,25,4,73,7,1,7,390
Guacamole | 1 order | 230,22,4,8,6,1,2,370`, 'Bowls are counted with rice, beans, salsa, sour cream, and cheese. Change the numbers if yours was different.'],
  ['dunkin', 'Dunkin’', ['dunkindonuts', 'dunkindoughnuts'], `
# Breakfast
Wake-Up Wrap | 1 wrap | 180,10,4,14,0,1,7,470
Egg & Cheese on a Bagel | 1 sandwich | 460,13,5,66,4,8,19,1010
Bacon, Egg & Cheese on a Bagel | 1 sandwich | 520,18,6,67,4,8,23,1200
Sausage, Egg & Cheese on a Bagel | 1 sandwich | 680,34,12,68,5,8,26,1500
Turkey, Egg & Cheese | 1 sandwich | 470,25,8,39,1,4,23,1080
Sourdough Breakfast Sandwich | 1 sandwich | 650,32,11,58,3,2,31,1360
Bagel, no spread | 1 bagel | 320,1,0,67,4,13,11,510
Stuffed Bagel Minis | 1 order | 240,10,6,32,2,5,7,400
Hash Browns | 1 order | 110,6,1.5,13,1,1,1,360
# Desserts & shakes
Glazed Donut | 1 donut | 240,11,4.5,33,1,13,4,270
Creme Donut | 1 donut | 270,11,4.5,39,1,18,5,320
Chocolate or Frosted Donut | 1 donut | 360,20,9,41,1,21,4,340
Munchkin | 1 munchkin | 60,3,1.5,7,0,3,1,60
# Drinks
Coffee, black | 1 medium | 5,0,0,0,0,0,1,10
Iced Coffee, black | 1 medium | 5,0,0,0,0,0,1,10
Latte | 1 medium | 170,9,5,14,0,13,9,125
Cappuccino | 1 medium | 120,6,3.5,10,0,9,6,85
Macchiato | 1 medium | 120,6,3.5,10,0,9,6,90
Iced Macchiato | 1 medium | 120,6,3.5,10,0,9,6,90
Matcha Latte | 1 medium | 180,0,0,34,1,32,11,115
Frozen Matcha Latte | 1 medium | 360,0,0,83,1,82,6,70
Chai Latte | 1 medium | 290,9,5,43,2,40,9,150
Frozen Coffee | 1 medium | 410,4.5,2.5,88,0,84,5,115
Hot Chocolate | 1 medium | 330,10,9,59,2,46,3,320`],
  ['wafflehouse', 'Waffle House', [], `
# Breakfast
Original Waffle | 1 waffle | 410,18,10,55,2,15,8,870
Pecan Waffle | 1 waffle | 560,33,11,58,4,16,10,870
Chocolate Chip Waffle | 1 waffle | 520,24,12,71,3,28,9,870
Blueberry Waffle | 1 waffle | 470,18,10,69,3,29,8,870
All-Star Special | 1 plate | 1060,54,18,100,4,20,45,2650
Steak & Eggs | 1 plate | 620,38,14,8,0,1,57,1010
Scrambled Eggs | 2 eggs | 180,14,5,1,0,1,13,240
Bacon, Egg & Cheese Biscuit | 1 sandwich | 580,35,15,37,1,3,25,1660
Sausage, Egg & Cheese Biscuit | 1 sandwich | 680,44,18,37,1,3,26,1790
Hashbrown Bowl, Sausage, Egg & Cheese | 1 bowl | 920,58,21,57,3,3,37,1870
Hashbrown Bowl, Chicken Melt | 1 bowl | 635,28,10,55,3,3,38,1540
Bacon | 3 strips | 120,9,3,1,0,0,9,560
Sausage Patties | 2 patties | 290,24,9,2,0,1,15,710
City Ham | 1 order | 110,4,1,2,0,2,16,960
Country Ham | 1 order | 130,5,2,2,0,1,18,2020
# Burgers
Hamburger | 1 burger | 560,28,11,48,2,9,28,920
Cheeseburger | 1 burger | 620,33,14,48,2,9,31,1150
Texas Patty Melt | 1 sandwich | 710,40,16,54,2,5,35,1240
# Chicken
Chicken Sandwich Deluxe | 1 sandwich | 590,27,5,57,2,7,30,1340
Grilled Chicken Breast | 1 breast | 140,3,1,0,0,0,28,450
# Salads & soups
Garden Salad | 1 salad | 35,0,0,7,2,4,2,60
Grilled Chicken Salad | 1 salad | 230,8,2,14,3,5,28,660
Bert’s Chili | 1 bowl | 280,12,5,23,4,4,22,1070
# Sides
Hashbrowns, plain | 1 order | 250,13,2,29,2,1,4,340
Hashbrowns, smothered | 1 order | 310,17,4,31,2,2,7,530
Hashbrowns, covered | 1 order | 370,23,10,29,2,1,12,650
Hashbrowns, all the way | 1 order | 490,29,11,40,3,3,20,1110
Grits | 1 order | 180,8,5,24,1,1,4,390
Grilled Biscuit | 1 biscuit | 380,25,14,34,1,1,5,900
Texas Toast | 1 slice | 200,12,4,19,1,2,3,300
White Toast | 2 slices | 230,13,4,26,1,3,4,370
Wheat Toast | 2 slices | 220,12,4,22,4,2,8,330
Raisin Toast | 2 slices | 300,14,6,38,2,16,6,360
Syrup | 1 order | 210,0,0,53,0,49,0,30`],
  ['crackerbarrel', 'Cracker Barrel', [], `
# Breakfast
Old Country Breakfast | 1 plate | 860,48,15,74,4,18,44,2610
Sunrise Sampler | 1 plate | 780,42,14,65,4,15,40,2230
Country Biscuit Breakfast | 1 plate | 690,39,15,63,2,9,24,2080
Momma’s Pancake Breakfast | 1 plate | 930,34,11,127,4,34,40,2730
Buttermilk Pancake Breakfast | 1 plate | 840,28,9,118,3,28,36,2540
French Toast Breakfast | 1 plate | 790,33,11,95,2,33,35,2000
Peach French Toast | 1 plate | 730,25,9,108,3,62,18,950
French Toast | 3 slices | 540,19,6,74,2,31,19,930
Blueberry Pancakes | 3 pancakes | 590,15,4,99,4,38,15,1270
Strawberry Pancakes | 3 pancakes | 620,16,4,104,3,50,15,1260
Whole Grain Pancakes | 3 pancakes | 530,14,3,84,7,22,17,1340
Western Omelet | 1 omelet | 570,37,13,19,2,4,42,1570
Eggs, any style | 2 eggs | 180,14,5,1,0,1,13,240
Biscuit | 1 biscuit | 290,13,5,40,1,3,6,760
Grits | 1 order | 240,10,6,33,1,1,5,570
Sawmill Gravy | 1 order | 130,8,3,11,0,0,5,580
Maple Syrup | 3 tbsp | 180,0,0,46,0,44,0,0
# Main dishes
Chicken n’ Dumplins | 1 bowl | 530,18,6,64,3,6,28,1870
Grilled Chicken Tenders | 1 entree | 330,5,1,14,1,6,58,1460
Fried Chicken Tenders | 1 entree | 720,35,7,57,2,5,44,2640
Sunday Homestyle Chicken | 1 entree | 750,38,11,51,3,9,51,2140
Campfire Chicken | 1 entree | 660,30,9,32,3,14,67,2060
Country Fried Chicken | 1 entree | 900,47,13,73,3,7,48,2780
Country Fried Steak | 1 entree | 960,54,16,79,4,8,41,3030
Chicken Pot Pie | 1 entree | 820,48,19,70,4,6,28,2090
Meatloaf | 1 entree | 600,32,13,39,2,11,38,1690
Roast Beef | 1 entree | 500,20,9,28,2,5,51,1650
Beef Stew | 1 bowl | 430,15,6,44,5,8,29,1580
Grilled Pork Chops | 1 entree | 480,22,8,14,1,5,56,1470
Turkey & Stuffing | 1 entree | 630,24,9,55,3,8,50,2880
Country Ham | 1 order | 370,17,6,8,0,6,46,3520
Catfish | 1 entree | 610,31,7,47,3,5,37,1840
Cracker Barrel Sampler | 1 plate | 1140,57,19,108,5,24,55,3010
# Salads & soups
Vegetable Beef Soup | 1 bowl | 180,5,2,22,3,4,12,1090
Chicken & Rice Soup | 1 bowl | 190,6,2,22,1,3,12,1270
# Sides
Hashbrown Casserole | 1 side | 300,17,9,28,2,2,8,820
Mac & Cheese | 1 side | 330,15,8,39,1,4,12,820
Mashed Potatoes | 1 side | 270,14,8,30,2,2,5,590
Dumplins | 1 side | 290,8,3,45,2,3,8,730
Sweet Potato Casserole | 1 side | 450,16,7,74,4,44,5,390
Fried Apples | 1 side | 200,5,3,38,3,29,1,180
Green Beans | 1 side | 130,7,2,14,4,3,3,560
Turnip Greens | 1 side | 80,3,1,11,4,1,4,780
Pinto Beans | 1 side | 160,2,1,28,9,1,9,630
Carrots | 1 side | 110,4,2,17,3,9,2,320
Corn | 1 side | 210,8,4,32,3,7,5,440
Coleslaw | 1 side | 180,12,2,17,2,13,1,260
Macaroni & Tomatoes | 1 side | 170,2,1,33,2,5,5,640
Cornbread | 1 piece | 160,6,2,24,1,4,4,360
# Desserts & shakes
Double Chocolate Fudge Coca-Cola Cake | 1 slice | 640,28,14,97,3,73,7,530
Peach Cobbler | 1 order | 640,24,11,101,4,65,7,530
Apple Streusel Cake | 1 slice | 590,24,11,87,3,60,6,450
Lemon Icebox Pie | 1 slice | 480,22,12,66,1,53,7,340
Banana Pudding | 1 order | 380,17,8,52,1,37,7,280
# Drinks
Sweet Tea | 20 oz | 160,0,0,43,0,43,0,40
Lemonade | 20 oz | 200,0,0,52,0,50,0,30`],
  ['dominos', 'Domino’s', [], `
# Pizza
Cheese Pizza | 1 slice | 280,10,4.5,35,3,4,12,565
Pepperoni Pizza | 1 slice | 320,12.5,5.3,34,2,4,13,650
Deluxe Pizza | 1 slice | 340,15,5.6,37,2,4,13,690
Hawaiian Pizza | 1 slice | 350,16,6.5,36,2,4,15,790
MeatZZa Pizza | 1 slice | 370,18,8,34,1,3,15,850
ExtravaganZZa Pizza | 1 slice | 370,17,7,39,3,5,16,690
Buffalo Chicken Pizza | 1 slice | 375,18,9,35,1,3,18,950
# Main dishes
Chicken Alfredo Pasta | 1 order | 620,28,11,60,2,4,27,1020
Chicken Carbonara Pasta | 1 order | 690,35,18,63,2,5,32,1320
Italian Sausage Pasta | 1 order | 730,27,9,96,5,9,25,1280
Pasta Primavera | 1 order | 550,27,16,61,3,5,16,790
Oven-Baked Sandwich | 1 sandwich | 518,30,16,37,2,2,25,2000
# Salads & soups
Garden Salad | 1 salad | 200,9,4.5,17,4,6,8,220
# Sides
Stuffed Cheesy Bread | 1 piece | 140,6,3,16,1,1,6,240
Garlic Bread Twists | 2 pieces | 220,11,4.5,27,1,1,5,220
Buffalo Wings | 4 wings | 180,10,3.5,14,1,1,9,1110
BBQ Wings | 4 wings | 240,13,3.5,18,0,10,13,840
# Desserts & shakes
Chocolate Lava Crunch Cake | 1 cake | 350,17,10,47,1,31,4,150
Cinnamon Bread Twists | 2 pieces | 250,12,4.5,31,1,5,5,170`, 'Pizza numbers are for 1 slice. Set servings to how many slices you had.'],
  ['pandaexpress', 'Panda Express', ['panda'], `
# Chicken
Orange Chicken | 1 entree | 490,23,5,51,1,19,23,820
Grilled Teriyaki Chicken | 1 entree | 300,13,3,8,0,7,36,530
Kung Pao Chicken | 1 entree | 290,19,4,14,2,5,19,870
Honey Sesame Chicken Breast | 1 entree | 420,22,4,42,2,18,17,400
SweetFire Chicken Breast | 1 entree | 360,14,3,43,1,24,21,330
General Tso’s Chicken | 1 entree | 330,13,3,37,1,18,18,890
Black Pepper Chicken | 1 entree | 180,9,2,12,2,5,13,760
String Bean Chicken Breast | 1 entree | 190,9,2,13,3,6,14,780
Mushroom Chicken | 1 entree | 170,9,2,11,1,4,12,620
# Main dishes
Broccoli Beef | 1 entree | 150,7,2,13,2,5,9,710
Beijing Beef | 1 entree | 480,22,5,57,3,13,13,660
Black Pepper Angus Steak | 1 entree | 180,7,2,9,2,5,20,560
Shanghai Angus Steak | 1 entree | 210,10,3,14,1,6,19,530
Honey Walnut Shrimp | 1 entree | 370,23,4,35,1,18,13,470
Crispy Shrimp | 1 order | 260,14,3,20,0,1,14,520
Eggplant Tofu | 1 entree | 310,22,4,25,3,13,7,660
Orange Chicken Bowl | 1 bowl | 870,23,5,137,1,19,30,820
Teriyaki Chicken Bowl | 1 bowl | 680,13,3,94,1,7,43,1060
# Sides
Chow Mein | 1 side | 540,23,5,80,4,8,13,980
Fried Rice | 1 side | 620,26,5,85,2,3,15,980
White Steamed Rice | 1 side | 380,0,0,86,0,0,7,0
Brown Steamed Rice | 1 side | 420,4,1,86,4,0,9,15
Super Greens | 1 side | 130,6,1,14,4,4,7,530
Mixed Vegetables | 1 side | 80,1,0,15,6,5,4,530
Cream Cheese Rangoon | 3 pieces | 190,8,4,24,0,4,5,180
Chicken Egg Roll | 1 roll | 200,10,2,20,2,1,8,390
Veggie Spring Roll | 1 roll | 190,9,2,24,2,2,4,310
# Salads & soups
Hot & Sour Soup | 1 bowl | 80,1,0,16,1,2,5,1120
Wonton Soup | 1 bowl | 80,2,1,11,0,1,5,760
# Desserts & shakes
Fortune Cookie | 1 cookie | 30,0,0,7,0,3,0,20
Apple Pie Roll | 1 roll | 300,14,3,42,1,19,3,250`],
  ['fiveguys', 'Five Guys', ['5guys'], `
# Burgers
Little Hamburger | 1 burger | 540,26,12,39,2,8,23,380
Little Cheeseburger | 1 burger | 610,32,15,40,2,9,27,690
Little Bacon Burger | 1 burger | 620,33,14,39,2,8,28,640
Little Bacon Cheeseburger | 1 burger | 695,39,18,40,2,9,32,1000
Hamburger | 1 burger | 840,43,19,39,2,8,39,430
Cheeseburger | 1 burger | 980,55,26,40,2,9,47,1050
Bacon Burger | 1 burger | 920,50,22,39,2,8,44,690
Bacon Cheeseburger | 1 burger | 1060,62,29,40,2,9,52,1310
# Sandwiches & wraps
Hot Dog | 1 hot dog | 470,26,10,40,1,6,17,900
Grilled Cheese | 1 sandwich | 470,26,9,45,1,6,14,600
Veggie Sandwich | 1 sandwich | 440,15,6,62,5,10,11,1040
# Sides
Fries, little | 1 little | 620,27,5,86,6,0,9,200
Fries, regular | 1 regular | 1314,57,10,191,14,1,19,430
Fries, large | 1 large | 1474,66,12,222,16,1,22,530
# Desserts & shakes
Vanilla Milkshake | 1 shake | 670,39,24,69,0,65,12,290
Strawberry Milkshake | 1 shake | 690,39,24,74,0,70,12,230
Chocolate Milkshake | 1 shake | 840,52,32,83,2,77,13,370`],
];

const parse = (raw: string) => {
  const sections: Restaurant['sections'] = [];
  for (const line of raw.trim().split('\n')) {
    if (line.startsWith('# ')) { sections.push({ name: line.slice(2), items: [] }); continue; }
    const [name, serving, nums] = line.split(' | ');
    const [cal, fat, sat, carbs, fiber, sugar, protein, sodium] = nums.split(',').map(Number);
    sections[sections.length - 1].items.push({ name, serving, cal, fat, sat, unsat: Math.max(0, Math.round((fat - sat) * 10) / 10), carbs, fiber, sugar, protein, sodium });
  }
  return sections;
};
export const RESTAURANTS: Restaurant[] = RAW.map(([id, name, aka, raw, note]) => ({ id, name, aka, note, sections: parse(raw) }));

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '');
// "mcdonalds", "McDonald's" and "mcd" all find McDonald's
export const findRestaurant = (s: string) => { const q = plain(s); return q ? RESTAURANTS.find((r) => plain(r.name) === q || r.aka.includes(q)) : undefined; };
export const matchRestaurants = (s: string) => { const q = plain(s); return q ? RESTAURANTS.filter((r) => plain(r.name).includes(q) || r.aka.some((a) => a.startsWith(q))) : RESTAURANTS; };
