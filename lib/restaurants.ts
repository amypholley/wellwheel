// Restaurant menus for the food log. RULE: the goal is only numbers from the restaurant's own nutrition page or guide.
// Never estimate or work out a number. If the guide has no number, says "less than 1", or contradicts itself,
// write _ (it shows as blank). Don't add a new restaurant or item without its official guide.
// Older menus we haven't compared with the restaurant yet have "unchecked: true", and people see
// "Not checked with the restaurant yet." In a checked menu, a line starting with "? " is an older item the
// guide doesn't list (same label). In an unchecked menu, "+ " marks an item that has been checked.
// Each block: id, name, other names people type, the menu, where it came from (+ the date printed on the guide), optional note.
// Each menu line: name | serving | calories, fat, saturated fat, carbs, fiber, sugars, protein, sodium (mg)
// Lines starting with # are the menu's sections. When you re-check the numbers, change CHECKED.

export const CHECKED = '2026-12-29';
export type MenuItem = { name: string; serving: string; cal?: number; fat?: number; sat?: number; carbs?: number; fiber?: number; sugar?: number; protein?: number; sodium?: number; unchecked?: boolean };
export type Restaurant = { id: string; name: string; aka: string[]; src?: string; unchecked?: boolean; dated?: string; note?: string; sections: { name: string; items: MenuItem[] }[] };

const SIDES = 'Sides are listed on their own, so add each one you had.';
const PARTS = 'This restaurant lists each part on its own. Add each part you had.';
const APP = 'We have calories only for now. Steaks, burgers and other dishes that change with your choices aren’t here yet.';
type Info = { src?: string; unchecked?: boolean; dated?: string; note?: string };
const RAW: [string, string, string[], string, Info][] = [
  ['applebees', 'Applebee’s', ['applebee'], `
# Appetizers
Bacon Cheeseburger Wonton Tacos | 1 order | 720
Chicken Wonton Tacos | 1 order | 590
Chicken Quesadilla | 1 order | 1170
Brew Pub Pretzels & Beer Cheese Dip | 1 order | 1160
Crispy Pickle Fries | 1 order | 720
Crunchy Onion Rings | 1 order | 1380
Loaded Potato Waves | 1 order | 1420
Mozzarella Sticks | 1 order | 860
O-M-Cheese Beef Nachos | 1 order | 2060
O-M-Cheese Chicken Nachos | 1 order | 1940
Spinach & Artichoke Dip | 1 order | 990
White Queso Dip & Chips | 1 order | 920
# Main dishes
Fiesta Lime Chicken | 1 plate | 1190
Lemon Parmesan Chicken | 1 plate | 1030
Sesame Salmon Bowl | 1 bowl | 1100
Southwest Chicken Bowl | 1 bowl | 830
Tex-Mex Shrimp Bowl | 1 bowl | 710
# Pasta
Bourbon Street Chicken & Sausage Penne | 1 plate | 1410
Bourbon Street Shrimp & Sausage Penne | 1 plate | 1290
Breadsticks with Alfredo Sauce | 1 order | 1510
Chicken Parmesan Fettuccine | 1 plate | 1230
Classic Broccoli Alfredo with blackened shrimp | 1 plate | 1310
Classic Broccoli Alfredo with grilled chicken | 1 plate | 1440
Four-Cheese Mac & Cheese with Honey Pepper Chicken Tenders | 1 plate | 1360
Three-Cheese Chicken Penne | 1 plate | 1350
# Sides
Baked Potato | 1 side | 530
Loaded Baked Potato | 1 side | 600
Garlic Mashed Potatoes | 1 side | 260
Loaded Garlic Mashed Potatoes | 1 side | 440
Classic Fries | 1 side | 400
Fries Basket | 1 basket | 640
Waffle Fries | 1 side | 490
Waffle Fries Basket | 1 basket | 780
Crunchy Onion Rings, side | 1 side | 590
Four-Cheese Mac & Cheese with bacon | 1 side | 390
Buttery Fire-Roasted Corn | 1 side | 200
Garlicky Green Beans | 1 side | 150
Homestyle Cheesy Broccoli | 1 side | 220
Steamed Broccoli | 1 side | 100
Signature Cole Slaw | 1 side | 130
Breadstick | 1 breadstick | 180
# Desserts & shakes
Brownie Bite | 1 dessert | 330
Sizzlin’ Butter Pecan Blondie | 1 dessert | 1020
Sizzlin’ Caramel Apple Pie | 1 dessert | 1030
Triple Chocolate Meltdown | 1 dessert | 910`, { src: 'https://www.applebees.com/en/nutrition/interactive-menu', note: APP }],
  ['arbys', 'Arby’s', [], `
# Sandwiches & wraps
Classic Roast Beef | 1 sandwich | 360,14,5,37,2,5,23,970
Double Roast Beef | 1 sandwich | 510,24,9,38,2,5,38,1610
Half Pound Roast Beef | 1 sandwich | 610,30,12,38,2,5,48,2040
? Roast Beef, mid | 1 sandwich | 415,16,6,41,2,7,27,1290
? Roast Beef, large | 1 sandwich | 550,22,9,44,3,8,40,1680
Beef ’n Cheddar Classic | 1 sandwich | 450,20,6,45,2,9,23,1280
Beef ’n Cheddar, double | 1 sandwich | 630,32,11,48,2,9,39,2100
Beef ’n Cheddar, half pound | 1 sandwich | 740,39,14,48,2,9,49,2530
? Beef ’n Cheddar, mid | 1 sandwich | 530,24,8,48,2,12,31,1530
French Dip & Swiss | 1 sandwich | 530,21,10,50,2,3,34,2540
Angus Cheesesteak | 1 sandwich | 690,34,16,61,4,8,38,2110
Angus Cheesesteak Deluxe | 1 sandwich | 700,34,16,64,5,10,39,2120
Angus Cheesesteak, half pound | 1 sandwich | 1110,63,31,72,5,13,66,3720
Spicy Angus Cheesesteak | 1 sandwich | 800,44,20,64,4,9,39,2230
Spicy Angus Cheesesteak Deluxe | 1 sandwich | 810,44,20,66,5,10,39,2240
Spicy Angus Cheesesteak, half pound | 1 sandwich | 1320,84,39,77,5,14,67,3950
Reuben | 1 sandwich | 680,31,8,62,4,5,37,2420
Greek Gyro | 1 gyro | 700,44,13,55,4,6,23,1370
Roast Beef Gyro (some locations) | 1 gyro | 540,29,7,48,3,5,24,1300
? Turkey Gyro | 1 gyro | 470,22,8,45,3,5,26,1370
Turkey Ranch & Bacon Sandwich | 1 sandwich | 800,34,10,79,5,16,46,2480
Ham & Swiss Melt | 1 sandwich | 380,13,5,40,2,5,26,1370
Ham & Swiss Sandwich (some locations) | 1 sandwich | 730,29,9,81,5,15,37,1760
Super Roast Beef (some locations) | 1 sandwich | 440,19,6,43,3,11,23,1080
Arby’s Melt (some locations) | 1 sandwich | 330,12,4,39,2,5,18,940
ArbyQ (some locations) | 1 sandwich | 420,10,3.5,65,3,31,18,1220
Crispy Fish Sandwich | 1 sandwich | 560,25,4,65,0,9,20,1000
Spicy Fish Sandwich | 1 sandwich | 690,37,9,67,0,9,21,1130
Roast Beef Slider | 1 slider | 180,7,3,18,1,4,11,520
Ham Slider | 1 slider | 170,6,2,19,0,4,11,600
? Smokehouse Brisket | 1 sandwich | 650,32,12,55,2,14,34,1690
? Smokehouse Turkey | 1 sandwich | 560,22,8,58,3,8,33,1970
? Brisket Bacon Flatbread | 1 flatbread | 590,28,11,52,2,8,31,1540
? Greek Chicken Wrap | 1 wrap | 560,26,8,51,3,4,32,1360
? Pecan Chicken Salad Sandwich | 1 sandwich | 769,42,8,68,4,24,30,1040
# Chicken
Crispy Chicken Sandwich | 1 sandwich | 530,22,4.5,59,4,13,24,1410
Buffalo Chicken Sandwich | 1 sandwich | 530,22,4.5,59,4,12,24,2100
Chicken Bacon Swiss | 1 sandwich | 650,30,9.5,61,4,14,35,1760
Chicken Cordon Bleu | 1 sandwich | 650,30,9,59,4,11,35,1790
? Spicy Deluxe Crispy Chicken Sandwich | 1 sandwich | 600,29,6,56,2,7,28,1480
Classic Chopped Chicken Sub | 1 sub | 700,30,8,77,4,10,29,1710
Honey BBQ Chopped Chicken Sub | 1 sub | 710,26,7,90,4,21,29,2020
Honey Mustard Chopped Chicken Sub | 1 sub | 790,38,9,82,4,15,29,1910
Buffalo Chopped Chicken Sub | 1 sub | 680,28,7,79,4,10,29,2420
Chicken Tenders, 2 piece | 2 pieces | 160,9,1.5,7,1,0,13,420
Chicken Tenders, 3 piece | 3 pieces | 370,18,3,28,2,0,23,1190
Chicken Tenders, 5 piece | 5 pieces | 610,30,4.5,47,3,0,39,1990
Chicken Slider | 1 slider | 230,9,2,25,1,2,11,620
Buffalo Chicken Slider | 1 slider | 260,12,2,26,1,3,10,910
Ranch Chicken Wrap | 1 wrap | 400,23,7,32,1,1,16,1000
Honey Mustard Chicken Wrap | 1 wrap | 380,21,7,34,1,3,15,990
# Main dishes
Steak Nuggets, 5 piece | 5 pieces | 140,5,2,2,1,2,20,440
Steak Nuggets, 9 piece | 9 pieces | 240,10,3.5,3,2,4,36,780
Steak ’n Mac Bowl | 1 bowl | 680,38,14,47,3,13,37,1880
# Breakfast
Sausage Biscuit | 1 biscuit | 500,33,15,36,1,3,12,1450
Bacon Biscuit | 1 biscuit | 340,17,10,36,1,3,10,1180
Ham Biscuit | 1 biscuit | 340,16,9,37,1,4,13,1420
Chicken Biscuit | 1 biscuit | 390,18,9,44,2,2,13,1330
Bacon, Egg & Cheese Biscuit | 1 biscuit | 470,28,14,37,1,4,18,1720
Sausage, Egg & Cheese Biscuit | 1 biscuit | 630,44,20,39,1,4,19,1910
Ham, Egg & Cheese Biscuit | 1 biscuit | 460,24,12,38,1,3,21,1750
Bacon, Egg & Cheese Croissant | 1 croissant | 430,26,13,29,1,4,18,1010
Sausage, Egg & Cheese Croissant | 1 croissant | 580,43,19,30,1,4,19,1200
Ham, Egg & Cheese Croissant | 1 croissant | 410,23,11,30,1,3,21,1040
Bacon, Egg & Cheese Wrap | 1 wrap | 410,24,9,29,1,2,18,1330
Sausage, Egg & Cheese Wrap | 1 wrap | 550,39,14,30,1,3,17,1420
Ham, Egg & Cheese Wrap | 1 wrap | 400,21,8,31,1,2,20,1390
Bacon, Egg & Cheese Sourdough | 1 sandwich | 470,22,8,46,2,5,23,1260
Sausage, Egg & Cheese Sourdough | 1 sandwich | 630,38,13,47,2,5,24,1450
Ham, Egg & Cheese Sourdough | 1 sandwich | 460,18,5,47,2,4,26,1290
French Toast Sticks | 1 order | 590,25,4.5,82,3,36,8,540
Sausage Gravy Biscuit | 1 biscuit | 480,28,13,48,1,3,9,1770
? Cheddar Biscuit | 1 biscuit | 340,18,8,39,1,4,7,790
# Salads & soups
? Roast Chicken Salad | 1 salad | 210,8,4,16,3,5,22,870
# Sides
Curly Fries, small | 1 small | 250,13,2,29,3,0,3,570
Curly Fries, medium | 1 medium | 410,22,3,49,5,0,5,940
Curly Fries, large | 1 large | 550,29,4,65,6,0,6,1250
? Loaded Curly Fries | 1 order | 650,35,10,68,6,1,14,1900
Crinkle Fries, small | 1 small | 250,12,1.5,32,0,0,3,300
Crinkle Fries, medium | 1 medium | 390,19,2.5,49,0,0,5,460
Crinkle Fries, large | 1 large | 530,26,3.5,68,0,0,7,630
Potato Cakes, 2 piece | 2 pieces | 250,14,2,23,2,0,2,430
Potato Cakes, 3 piece | 3 pieces | 370,21,3,35,4,0,3,650
Potato Cakes, 4 piece | 4 pieces | 490,28,4.5,46,5,0,4,860
Mozzarella Sticks, 4 piece | 4 pieces | 440,23,9,37,2,3,19,1410
Mozzarella Sticks, 6 piece | 6 pieces | 650,35,14,56,3,4,29,2110
Jalapeño Bites, 5 piece | 5 pieces | 290,17,6,31,2,3,5,660
Jalapeño Bites, 8 piece | 8 pieces | 470,27,10,50,3,4,8,1060
White Cheddar Mac ’n Cheese | 1 order | 470,27,12,40,1,10,17,1310
Applesauce | 1 cup | 45,0,0,13,2,11,0,0
# Desserts & shakes
Apple Turnover | 1 turnover | 430,18,9,65,2,39,4,210
Cherry Turnover | 1 turnover | 390,13,6,65,2,40,4,200
Peach Cobbler Roll | 1 roll | 170,8,3,23,1,8,2,290
Vanilla Shake, small | 1 small | 480,17,11,70,0,64,12,300
Vanilla Shake, medium | 1 medium | 620,21,14,93,0,85,16,400
Vanilla Shake, large | 1 large | 870,29,19,129,1,119,23,560
Chocolate Shake, small | 1 small | 540,17,11,86,1,76,12,320
Chocolate Shake, medium | 1 medium | 700,21,14,113,1,99,16,420
Chocolate Shake, large | 1 large | 970,29,19,158,2,138,22,590
Jamocha Shake, small | 1 small | 540,16,10,88,1,74,12,320
Jamocha Shake, medium | 1 medium | 700,20,13,116,1,97,15,420
Jamocha Shake, large | 1 large | 980,28,18,161,1,136,22,600
# Drinks
Coca-Cola, small | 1 small | 120,0,0,34,1,34,0,35
Coca-Cola, medium | 1 medium | 180,0,0,48,1,48,0,50
Coca-Cola, large | 1 large | 260,0,0,71,1,71,0,75
Dr Pepper, small | 1 small | 130,0,0,34,0,34,0,40
Dr Pepper, medium | 1 medium | 180,0,0,49,0,48,0,55
Dr Pepper, large | 1 large | 260,0,0,72,0,70,0,80
Sprite, small | 1 small | 120,0,0,33,1,33,0,60
Sprite, medium | 1 medium | 170,0,0,46,1,46,0,90
Strawberry Lemonade, small | 1 small | 140,0,0,36,0,34,0,10
Strawberry Lemonade, medium | 1 medium | 190,0,0,49,0,46,0,10
Sweet Tea, small | 1 small | 60,0,0,14,0,14,0,0
Sweet Tea, medium | 1 medium | 70,0,0,19,0,18,0,0
Sweet Tea, large | 1 large | 120,0,0,32,0,30,0,0
Diet Coke, medium | 1 medium | 0,0,0,0,1,0,0,60
Coffee | 12 oz | 0,0,0,0,0,0,0,5
Orange Juice | 1 bottle | 160,0,0,33,1,26,2,0
# Sauces
Arby’s Sauce | 1 packet | 15,0,0,3,0,2,0,180
Horsey Sauce | 1 packet | 60,5,1,3,0,2,0,150
Ranch Dipping Sauce | 1 cup | 100,10,2,1,0,1,1,135
Honey Mustard Dipping Sauce | 1 cup | 130,13,2,5,0,4,0,160
BBQ Dipping Sauce | 1 cup | 70,0,0,16,0,15,0,290
Buffalo Dipping Sauce | 1 cup | 10,1,0,2,0,0,0,720
Marinara Sauce | 1 cup | 20,0,0,4,1,3,1,170
Cheddar Cheese Sauce | 1 cup | 50,3.5,0.5,4,0,0,1,370
Bronco Berry Sauce | 1 cup | 60,0,0,15,0,15,0,25
Ketchup | 1 packet | 10,0,0,3,0,2,0,85`, { src: 'https://www.arbys.com/nutrition', dated: '2026-10' }],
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
Mozzarella Fries | 8 pieces | 480,24,8,48,2,4,19,1570`, { unchecked: true }],
  ['chickfila', 'Chick-fil-A', ['cfa', 'chickfilet'], `
# Chicken
Chicken Sandwich | 183 g | 420,16,3.5,41,1,6,29,1470
Chicken Deluxe Sandwich | 247 g | 490,21,6,43,1,7,32,1710
Spicy Chicken Sandwich | 188 g | 450,18,4,44,1,6,28,1740
Spicy Deluxe Sandwich | 259 g | 540,24,8,46,2,7,34,1890
Grilled Chicken Sandwich | 206 g | 390,11,2.5,45,3,11,28,765
Grilled Chicken Club Sandwich | 237 g | 520,22,8,45,3,12,37,1055
? Honey Pepper Pimento Chicken Sandwich | 1 sandwich | 510,22,7,50,2,18,30,1290
? Smokehouse BBQ Bacon Sandwich | 1 sandwich | 550,24,8,48,2,15,34,1490
? Pretzel Cheddar Club Sandwich | 1 sandwich | 600,27,10,52,2,8,36,1590
Chicken Nuggets | 113 g | 250,11,2.5,11,0,1,27,1210
? Chicken Nuggets, 12 count | 12 pieces | 380,17,4,17,0,1,40,950
Grilled Nuggets | 95 g | 130,3,0.5,1,0,1,25,440
? Grilled Nuggets, 12 count | 12 pieces | 200,5,1,2,0,0,38,660
Chick-n-Strips | 136 g | 310,14,2.5,16,0,2,29,870
? Chick-n-Strips, 4 count | 4 strips | 410,18,4,29,1,0,35,1040
Cool Wrap | 231 g | 660,45,9,32,14,5,43,1420
# Kids
Nuggets Kid's Meal, 5 count (nuggets only) | 71 g | 160,7,1.5,7,0,1,17,760
Chick-n-Strips Kid's Meal, 2 count (strips only) | 91 g | 200,9,2,11,0,1,19,580
Grilled Nuggets Kid's Meal, 5 count (nuggets only) | 59 g | 80,2,0,1,0,0,16,270
Mac & Cheese Kid's Meal (mac only) | 227 g | 450,29,16,28,3,3,20,1190
# Breakfast
Chicken Biscuit | 153 g | 460,23,8,45,2,6,19,1510
Spicy Chicken Biscuit | 153 g | 450,22,8,44,3,5,19,1570
Chicken, Egg & Cheese Biscuit | 211 g | 550,28,12,48,3,7,27,1870
Bacon, Egg & Cheese Biscuit | 145 g | 420,23,11,38,2,4,15,1220
Sausage, Egg & Cheese Biscuit | 192 g | 620,42,18,38,2,4,22,1510
Chicken, Egg & Cheese Muffin | 187 g | 410,18,6,36,1,4,27,1320
Bacon, Egg & Cheese Muffin | 126 g | 300,13,6,28,1,2,16,710
Sausage, Egg & Cheese Muffin | 173 g | 490,32,13,29,1,1,23,1000
Egg White Grill | 172 g | 300,8,4,29,1,2,27,990
Chick-n-Minis | 127 g | 360,13,4,41,2,8,20,1060
Hash Brown Scramble Bowl | 233 g | 470,30,9,19,2,2,29,1350
Hash Brown Scramble Burrito | 304 g | 700,40,12,51,3,2,34,1770
Hash Browns | 77 g | 270,18,2.5,23,3,0,3,440
# Salads & soups
Cobb Salad | 411 g | 830,60,13,31,5,8,41,2180
? Cobb Salad with Grilled Nuggets | 1 salad | 290,14,6,12,4,5,30,940
Market Salad | 326 g | 550,31,6,42,5,26,28,1010
Spicy Southwest Salad | 424 g | 680,49,10,27,7,7,33,1570
Side Salad | 166 g | 470,42,8,14,4,5,6,700
Chicken Noodle Soup | 252 g | 190,4.5,1,27,2,2,11,1290
Chicken Tortilla Soup | 265 g | 350,11,2.5,39,18,4,25,1115
# Sides
Waffle Fries | 125 g | 420,24,4,45,5,1,5,240
? Waffle Fries, large | 1 large | 550,26,5,73,7,0,7,510
Mac & Cheese | 227 g | 450,29,16,28,3,3,20,1190
Fruit Cup | 125 g | 70,0,0,16,2,12,1,0
Kale Crunch Side | 112 g | 170,12,1.5,13,4,8,4,250
Berry Parfait | 206 g | 270,9,3.5,35,1,26,13,85
Waffle Potato Chips, original | 43 g | 220,13,3.5,25,2,0,3,250
Waffle Potato Chips, Chick-fil-A Sauce flavor | 43 g | 210,12,3,26,2,3,3,330
Buddy Fruits Apple Sauce | 90 g | 45,0,0,12,1,8,0,0
# Desserts & shakes
Vanilla Milkshake | 409 g | 580,23,15,82,1,80,13,390
Chocolate Milkshake | 409 g | 600,22,14,93,1,90,12,350
Strawberry Milkshake | 409 g | 560,18,11,92,1,86,10,370
Cookies & Cream Milkshake | 409 g | 630,25,15,91,1,84,13,430
Peppermint Chip Milkshake | 405 g | 650,22,14,105,1,92,11,340
Icedream Cone | 135 g | 180,4,2.5,32,0,25,4,90
Icedream Cup | 122 g | 140,3.5,2.5,24,0,24,4,75
Chocolate Chunk Cookie | 78 g | 370,17,9,49,3,26,5,230
Chocolate Fudge Brownie | 85 g | 370,21,8,47,2,35,4,140
# Drinks
Sweet Tea | 604 g | 120,0,0,31,0,30,0,0
Unsweetened Iced Tea | 604 g | 0,0,0,0,0,0,0,0
Lemonade | 612 g | 260,0,0,66,0,60,0,0
Diet Lemonade | 612 g | 60,0,0,15,0,11,0,10
Sunjoy, half sweet tea and half lemonade | 641 g | 240,0,0,60,0,57,0,0
Coca-Cola | 584 g | 170,0,0,46,0,46,0,45
Dr Pepper | 584 g | 170,0,0,44,0,44,0,50
Iced Coffee | 661 g | 200,4,3,34,0,34,7,115
Frosted Coffee | 374 g | 260,7,4.5,45,0,44,7,140
Frosted Coffee, vanilla | 400 g | 330,7,4.5,62,0,60,7,140
Frosted Coffee, mocha | 400 g | 330,7,4.5,61,1,59,7,150
Frosted Coffee, caramel | 406 g | 370,10,6,63,0,60,7,190
Frosted Coffee, peppermint chip | 369 g | 410,9,6,78,1,66,7,170
Frosted Lemonade | 383 g | 350,7,4.5,67,0,65,7,135
Frosted Lemonade, pineapple dragonfruit | 375 g | 360,7,4.5,70,0,63,7,150
Dr Pepper Float | 369 g | 320,7,4.5,60,0,59,7,150
Orange Juice | 326 g | 160,0,0,34,0,30,2,10
1% Milk | 213 g | 90,2,1.5,10,0,10,7,105
1% Chocolate Milk | 198 g | 140,2,1.5,23,0,21,7,160
Honest Kids Apple Juice | 170 g | 35,0,0,9,0,8,0,15
# Sauces
Chick-fil-A Sauce | 28 g | 140,13,2,6,0,6,0,170
Spicy Chick-fil-A Sauce | 28 g | 130,12,2,6,0,6,0,210
Polynesian Sauce | 28 g | 110,6,1,14,0,13,0,210
Honey Mustard Sauce | 28 g | 50,0,0,11,0,10,0,160
Barbeque Sauce | 28 g | 45,0,0,11,0,9,0,200
Garden Herb Ranch Sauce | 21 g | 100,11,2,1,0,0,0,170
Zesty Buffalo Sauce | 21 g | 25,2.5,0,1,0,0,0,570
Sweet & Spicy Sriracha Sauce | 28 g | 45,0,0,11,0,10,0,380
Honey Roasted BBQ Sauce | 12 g | 60,5,1,3,0,2,0,75
Avocado Lime Ranch Dressing | 57 g | 310,32,5,3,1,2,1,520
Creamy Salsa Dressing | 57 g | 290,31,5,2,0,1,1,630
Garden Herb Ranch Dressing | 57 g | 280,29,5,2,0,1,1,440
Zesty Apple Cider Vinaigrette | 56 g | 230,19,3,16,0,14,0,450
Light Balsamic Vinaigrette | 57 g | 80,4,0.5,10,0,9,0,360
Light Italian Dressing | 57 g | 25,1,0,3,0,2,0,470
Fat-Free Honey Mustard Dressing | 57 g | 90,0,0,22,1,18,0,330`, { src: 'https://www.chick-fil-a.com/nutrition-allergens' }],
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
? Chicken Burrito Bowl | 1 bowl | 765,30,16,69,9,5,52,1640
? Steak Burrito Bowl | 1 bowl | 735,29,15,70,10,5,41,1660
? Barbacoa Burrito Bowl | 1 bowl | 755,30,15,71,10,5,44,1860
? Carnitas Burrito Bowl | 1 bowl | 765,32,17,70,10,5,42,1720
? Cheese Quesadilla | 1 quesadilla | 880,55,19,61,9,1,28,1540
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
Lemonade | 20 oz | 200,0,0,52,0,50,0,30`, { unchecked: true }],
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
Misty Slush | 1 medium | 290,0,0,74,0,72,0,55`, { unchecked: true }],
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
  ['dennys', 'Denny’s', ['denny'], `
# Breakfast
Original Grand Slam (add your eggs) | 11 oz | 740,34,12,79,2,21,27,2300
All-American Slam with hash browns & white toast | 18 oz | 1200,81,27,58,1,3,55,2550
Fit Slam | 15 oz | 450,12,2.5,59,5,22,27,860
French Toast Slam (add your eggs) | 9 oz | 810,45,13,72,3,23,29,1650
Lumberjack Slam with hash browns & white toast (add your eggs) | 21 oz | 1260,57,16,136,3,25,48,4110
Berry Stuffed French Toast Slam (add your eggs) | 18 oz | 1240,61,23,136,6,67,39,2030
Berry Stuffed French Toast, a la carte | 16 oz | 950,37,15,134,6,66,22,1130
Berry Waffle Slam (add your eggs) | 12 oz | 1200,68,32,118,6,65,28,1680
Waffle Slam (add your eggs) | 9 oz | 1160,72,33,97,4,50,27,1660
Berry Waffles, a la carte | 2 waffles | 900,45,24,112,6,61,11,780
Choconana Pancake Slam (add your sides) | 2 pancakes | 840,25,14,149,9,74,15,1360
Cinnamon Roll Pancake Slam (add your sides) | 2 pancakes | 1100,26,11,207,4,145,10,1700
Double Berry Banana Pancake Slam (add your sides) | 2 pancakes | 490,7,2.5,97,6,32,11,1360
Hearty 9-Grain Pancake Slam (add your sides) | 2 pancakes | 730,11,3.5,142,8,35,14,1960
Plant Based Slam | 23 oz | 1000,19,5,191,12,53,17,2420
Berry Vanilla One Crepe Breakfast with hash browns | 10 oz | 440,20,6,60,3,23,5,670
Berry Vanilla Two Crepe Breakfast with hash browns | 16 oz | 710,32,11,96,5,45,9,880
Loaded Veggie Omelette with hash browns & white toast | 19 oz | 920,56,16,63,3,6,36,1540
Mile High Denver Omelette with hash browns & white toast | 19 oz | 1090,67,21,69,2,12,51,3130
Moons Over My Hammy Omelette with hash browns & white toast | 19 oz | 1080,67,21,64,1,9,52,2760
Philly Cheesesteak Omelette with hash browns & white toast | 21 oz | 1130,71,21,63,2,5,54,2010
Ultimate Omelette with hash browns & white toast | 21 oz | 1150,77,23,63,3,7,46,2190
Country-Fried Steak & Eggs with hash browns & white toast (add your eggs) | 14 oz | 810,43,13,82,2,4,22,1850
Moons Over My Hammy with hash browns | 17 oz | 960,55,18,68,3,3,45,2570
Santa Fe Sizzlin’ Skillet (add your eggs) | 12 oz | 770,58,19,38,4,4,27,1890
Sirloin Steak & Eggs with hash browns & white toast (add your eggs) | 16 oz | 770,36,8,56,1,3,50,1930
T-Bone Steak & Eggs with hash browns & white toast (add your eggs) | 18 oz | 910,49,16,55,1,3,59,2190
Grand Slamwich with hash browns | 19 oz | 1300,77,26,92,3,7,59,3750
# Breakfast sides
Egg, scrambled | 1 egg | 110,9,2.5,1,0,0,7,180
Egg, fried or basted | 1 egg | 90,8,2,0,0,0,6,100
Egg, boiled | 1 egg | 60,4,1.5,0,0,0,6,60
Egg white | 1 egg | 40,0,0,0,0,0,7,115
Bacon Strips, 2 | 2 strips | 130,9,3,1,0,1,12,520
Turkey Bacon Strips, 2 | 2 strips | 70,4,1,1,0,1,7,330
Sausage Links, 2 | 2 links | 160,15,5,1,0,0,5,380
Grilled Ham Slice | 3 oz | 120,4,1.5,7,0,6,14,860
Hash Browns | 5 oz | 180,8,1.5,24,1,1,1,460
Cheddar Cheese Hash Browns | 5 oz | 250,14,6,24,1,1,6,580
Red-Skinned Potatoes | 5 oz | 250,13,2.5,30,3,2,4,800
Buttermilk Pancakes, 2 | 2 pancakes | 450,11,3.5,77,2,20,10,1390
Hearty 9-Grain Pancakes, 2 | 2 pancakes | 730,11,3.5,142,8,35,14,1960
French Toast, 2 slices | 2 slices | 360,16,3.5,47,2,8,15,470
Waffle | 1 waffle | 450,26,13,48,2,25,5,390
Buttermilk Biscuit | 1 biscuit | 230,13,8,26,1,3,3,520
Biscuit & Gravy | 5 oz | 320,20,10,31,1,4,5,820
White Toast, no margarine | 2 slices | 160,1.5,0,31,0,2,5,320
White Toast with margarine | 2 slices | 240,10,2,31,0,2,5,400
English Muffin, no margarine | 1 muffin | 140,1,0,29,1,1,5,220
English Muffin with margarine | 1 muffin | 190,6,1,29,1,1,5,270
Flour Tortillas, 3 | 3 tortillas | 250,5,2.5,42,1,0,6,590
Seasonal Fruit | 6 oz | 100,0,0,25,3,17,1,5
# Appetizers
Boneless Chicken Wings with BBQ sauce | 8 pieces | 740,36,5,71,4,27,34,2850
Boneless Chicken Wings with Buffalo sauce | 8 pieces | 770,52,8,42,4,0,34,3730
Mozzarella Cheese Sticks, 8 | 8 pieces | 690,32,13,70,0,7,32,1680
Premium Chicken Tenders, 5 | 5 pieces | 680,40,5,38,3,0,45,2520
Zesty Nachos | 25 oz | 1660,106,36,170,11,15,44,3370
Zesty Nachos, half order | 15 oz | 870,55,19,69,6,9,25,1820
# Burgers
Bacon Avocado Cheeseburger | 15 oz | 1050,70,23,53,7,11,54,1660
Double Bacon Avocado Cheeseburger | 20 oz | 1460,100,38,54,7,11,85,2230
Bourbon Bacon Burger | 15 oz | 920,51,20,62,4,21,54,1710
Double Bourbon Bacon Burger | 20 oz | 1320,80,35,62,3,21,79,2050
Single Cheeseburger (add your cheese) | 12 oz | 600,29,13,48,3,10,35,880
Double Cheeseburger (add your cheese) | 15 oz | 920,53,23,48,3,10,62,1320
Slamburger (add your egg) | 11 oz | 870,48,20,57,2,9,52,2000
Double Slamburger (add your egg) | 16 oz | 1280,78,35,58,2,10,82,2830
Triple Juicy Burger | 19 oz | 1430,97,41,44,2,14,93,2610
Dr. Praeger’s Veggie Patty | 1 patty | 210,9,1,25,14,1,8,560
# Sandwiches & wraps
Cali Club Sandwich | 14 oz | 840,48,13,56,9,11,49,2190
Crispy Chicken Bacon Ranch Sandwich | 19 oz | 1160,74,21,67,6,7,58,2670
BBQ Bacon Chicken Sandwich | 14 oz | 760,31,11,69,3,29,55,2230
Brisket Melt | 18 oz | 1330,96,25,56,3,8,58,2890
Pot Roast Melt | 13 oz | 820,44,15,46,3,3,59,1630
Super Bird | 11 oz | 680,34,14,47,2,4,47,1740
# Main dishes
Bourbon Chicken Sizzlin’ Skillet | 21 oz | 840,35,7,69,7,36,65,2920
Country-Fried Steak with gravy & dinner bread | 14 oz | 960,56,21,78,3,4,35,2240
Crazy Spicy Sizzlin’ Skillet | 20 oz | 1040,69,23,48,5,9,59,3640
Fried Fish Platter with dinner bread | 13 oz | 900,55,9,68,1,8,33,1660
Smokehouse Mac ’N’ Cheese Skillet | 18 oz | 1190,78,24,69,3,27,52,3220
Roast Turkey with gravy & dinner bread | 10 oz | 420,18,3,28,1,2,36,1380
Plate Lickin’ Chicken Fried Chicken with dinner bread | 16 oz | 1070,62,14,68,6,3,60,3230
Premium Chicken Tenders with dinner bread | 10 oz | 860,47,7,63,3,2,51,2860
Sirloin Steak with dinner bread | 10 oz | 530,25,7,27,1,2,49,1420
T-Bone Steak with dinner bread | 13 oz | 680,38,14,26,1,2,57,1690
Spaghetti & Meatballs with dinner bread | 22 oz | 1200,58,21,125,6,15,49,2340
Wild Alaska Salmon with dinner bread | 9 oz | 540,31,8,27,1,2,37,1300
# 55+ menu
55+ Starter (add your egg & meat) | 7 oz | 420,18,3.5,54,1,2,7,860
55+ Scrambled Eggs & Cheddar Breakfast | 17 oz | 1040,58,21,80,2,21,46,2780
55+ Omelette with hash browns & white toast | 16 oz | 930,57,16,61,2,6,39,2080
55+ Country-Fried Steak with gravy & dinner bread | 8 oz | 580,32,12,53,2,3,21,1350
55+ Wild Alaska Salmon with dinner bread | 9 oz | 540,31,8,27,1,2,37,1300
# Kids
Jr. Grand Slam (add your egg) | 5 oz | 340,19,6,30,1,8,12,1000
Jr. Birthday Cake Pancakes | 3 pancakes | 330,8,4,60,1,31,5,570
Jr. Chocolate Chip Pancakes | 3 pancakes | 220,6,3,38,2,15,5,510
Jr. Cheeseburger | 6 oz | 470,25,12,34,1,5,27,1000
Jr. Mac & Cheese | 7 oz | 300,9,2.5,44,2,8,10,650
Jr. Premium Chicken Tenders | 2 pieces | 270,16,2,15,1,0,18,1000
Jr. Spaghetti | 8 oz | 250,3.5,0,48,3,8,8,510
Jr. Waffle Slam (add your egg & meat) | 1 waffle | 450,26,13,48,2,25,5,390
# Salads & soups
Cobb Salad, no dressing | 14 oz | 480,31,10,25,7,7,28,930
House Salad, no dressing | 10 oz | 190,9,4.5,19,3,6,9,340
Garden Side Salad, no dressing | 7 oz | 170,9,4.5,16,2,4,8,340
Crispy Fried Chicken, added to a salad | 5 oz | 410,24,3,23,2,0,27,1500
Grilled Chicken Breast, added to a salad | 1 breast | 200,9,2.5,1,0,0,29,820
Chicken Noodle Soup, cup | 8 oz | 260,10,4,28,2,4,14,2580
Chicken Noodle Soup, bowl | 12 oz | 390,15,6,43,2,5,21,3880
Loaded Baked Potato Soup, cup | 8 oz | 360,24,11,24,0,5,12,1310
Loaded Baked Potato Soup, bowl | 12 oz | 470,30,14,35,0,7,14,1810
# Sides
Wavy-Cut Fries | 5 oz | 400,22,4,46,4,0,4,470
Seasoned Fries | 5.5 oz | 490,26,5,57,8,1,7,1100
Beer-Battered Onion Rings | 5 oz | 400,27,4.5,35,3,5,4,710
Mac ’N Cheese | 4 oz | 240,15,7,15,1,4,11,790
Red Rustic Mashed Potatoes | 1 serving | 250,11,7,32,8,5,5,940
Broccoli | 4 oz | 35,0,0,6,3,1,3,180
Sweet Corn | 1 serving | 290,15,2.5,33,9,14,7,310
Whole Grain Rice | 5 oz | 240,2.5,0.5,48,5,2,6,360
Garlic Toast or Dinner Bread | 2 pieces | 190,7,2,25,1,2,6,360
# Desserts & shakes
Brownie Sundae with OREO Pieces | 10 oz | 900,33,14,144,1,98,9,520
Cookie Dough Lover’s Pie | 8 oz | 710,34,18,98,2,66,8,550
New York Style Cheesecake | 5 oz | 490,32,19,42,1,29,9,370
New York Style Cheesecake with strawberry topping | 7 oz | 560,33,19,57,1,42,9,370
Oven-Baked Caramel Apple Pie Crisp | 14 oz | 880,28,17,147,1,105,9,450
Milk Shake, chocolate | 12 oz | 680,32,21,89,0,70,12,160
Milk Shake, OREO | 12 oz | 760,41,24,90,1,65,11,430
Milk Shake, strawberry | 12 oz | 550,26,16,77,1,56,9,200
Milk Shake, vanilla | 12 oz | 620,32,21,78,0,68,9,220
# Drinks
Coffee | 8 oz | 0,0,0,0,0,0,0,0
Salted Caramel Cold Brew | 11 oz | 410,9,5,72,0,66,9,450
Sweet & Creamy Cold Brew | 10 oz | 210,5,3,35,0,32,9,125
Iced Tea, unsweet | 12 oz | 5,0,0,1,0,0,0,10
Iced Tea, sweet | 12 oz | 160,0,0,40,0,39,0,10
Hot Chocolate | 8 oz | 230,3.5,1.5,47,0,38,3,330
Orange Juice | 15 oz | 210,0,0,51,0,45,3,0
Apple Juice | 15 oz | 210,0,0,52,0,49,1,10
2% Milk | 15 oz | 230,9,6,22,0,22,15,220
Chocolate Milk | 15 oz | 290,4.5,2,46,0,46,16,300
Lemonade | 12 oz | 150,0,0,40,0,37,0,0
Strawberry Lemonade | 12 oz | 210,0,0,55,0,50,0,0
Mango Smoothie | 15 oz | 340,0,0,86,0,78,3,95
Strawberry Banana Smoothie | 15 oz | 330,0.5,0,82,2,68,4,95
Coca-Cola | 12 oz | 180,0,0,49,0,49,0,40
Dr Pepper | 12 oz | 140,0,0,39,0,39,0,45
Sprite | 12 oz | 170,0,0,47,0,47,0,80
# Sauces
Maple-Flavored Syrup | 2 oz | 220,0,0,54,0,29,0,40
Maple-Flavored Syrup, sugar-free | 2 oz | 15,0,0,6,0,0,0,110
Ranch Dressing | 1.5 oz | 200,21,4,1,0,0,0,290
Blue Cheese Dressing | 1.5 oz | 150,16,3.5,2,0,0,2,320
Honey Mustard Dressing | 1.5 oz | 190,15,2.5,12,0,7,0,200
Thousand Island Dressing | 1.5 oz | 180,16,2.5,7,0,7,0,410
Balsamic Vinaigrette, low-fat | 1.5 oz | 60,2,0,11,0,11,0,250
Italian Dressing, fat-free | 1.5 oz | 20,0,0,4,0,3,0,410
Diner Q Sauce | 1.5 oz | 220,21,3.5,9,0,8,0,310
BBQ Sauce | 1.5 oz | 90,0,0,23,0,20,0,350
Buffalo Sauce | 1.5 oz | 110,12,2,1,0,0,0,1010
Country Gravy | 1 oz | 20,1.5,0,2,0,0,0,105
Sour Cream | 1 oz | 45,4,2,1,0,0,1,5
Whipped Margarine | 0.5 oz | 40,4.5,1.5,0,0,0,0,35`, { src: 'https://www.dennys.com/sites/default/files/2025-12/391600_OCT25_MENU_Core%20Nutrition%20Guide_V4_R2R.pdf', dated: '2025-10', note: SIDES }],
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
Cinnamon Bread Twists | 2 pieces | 250,12,4.5,31,1,5,5,170`, { unchecked: true, note: 'Pizza numbers are for 1 slice. Set servings to how many slices you had.' }],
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
Hot Chocolate | 1 medium | 330,10,9,59,2,46,3,320`, { unchecked: true }],
  ['fiveguys', 'Five Guys', ['5guys'], `
# Burgers
Hamburger Patty | 1 patty | 302,17,8,0,0,0,16,50
Hamburger Bun | 1 bun | 240,8,3,35,1,6,7,310
Cheese | 1 slice | 70,6,3.5,_,0,_,_,_
? Little Hamburger | 1 burger | 540,26,12,39,2,8,23,380
? Little Cheeseburger | 1 burger | 610,32,15,40,2,9,27,690
? Little Bacon Burger | 1 burger | 620,33,14,39,2,8,28,640
? Little Bacon Cheeseburger | 1 burger | 695,39,18,40,2,9,32,1000
? Hamburger | 1 burger | 840,43,19,39,2,8,39,430
? Cheeseburger | 1 burger | 980,55,26,40,2,9,47,1050
? Bacon Burger | 1 burger | 920,50,22,39,2,8,44,690
? Bacon Cheeseburger | 1 burger | 1060,62,29,40,2,9,52,1310
# Sides
Fries, little | 1 little | 526,23,4,72,8,2,8,531
Fries, regular | 1 regular | 953,41,7,131,15,4,15,962
Fries, large | 1 large | 1314,57,10,181,21,6,20,1327
# Desserts & shakes
Vanilla Shake Base (no mix-ins) | 1 shake | 524,25,16,65,0,64,10,317
? Vanilla Milkshake | 1 shake | 670,39,24,69,0,65,12,290
? Strawberry Milkshake | 1 shake | 690,39,24,74,0,70,12,230
? Chocolate Milkshake | 1 shake | 840,52,32,83,2,77,13,370
# Sandwiches & wraps
? Hot Dog | 1 hot dog | 470,26,10,40,1,6,17,900
? Grilled Cheese | 1 sandwich | 470,26,9,45,1,6,14,600
? Veggie Sandwich | 1 sandwich | 440,15,6,62,5,10,11,1040`, { src: 'https://www.fiveguys.com/wp-content/uploads/2025/07/five-guys-us-nutrition-allergen-guide-english-1-final.pdf', dated: '2025-07', note: PARTS }],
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
Ranch Sauce | 1 packet | 110,11,2,2,0,1,1,220`, { unchecked: true }],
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
  ['mcdonalds', 'McDonald’s', ['mcd', 'mcds', 'mickeyds', 'macdonalds'], `
# Burgers
Hamburger | 1 burger | 250,9,3.5,30,1,5,12,510
Cheeseburger | 1 burger | 300,13,6,31,2,6,15,720
McDouble | 1 burger | 390,20,9,32,2,6,22,920
Double Cheeseburger | 1 burger | 440,24,11,34,2,6,25,1120
+ Quarter Pounder with Cheese | 1 burger | 520,26,12,42,2,10,30,1140
+ Big Mac | 1 burger | 580,34,11,45,3,7,25,1060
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
Caramel Frappé | 1 medium | 490,20,13,70,1,62,8,90`, { unchecked: true, src: 'https://www.mcdonalds.com/us/en-us/about-our-food/nutrition-calculator.html' }],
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
  ['pandaexpress', 'Panda Express', ['panda'], `
# Chicken
Orange Chicken | 6.2 oz | 560,25,5,63,1,24,19,1000
Grilled Teriyaki Chicken | 6.1 oz | 280,9,3,13,0,9,38,610
Kung Pao Chicken | 6.7 oz | 270,14,3,16,2,7,20,1300
Mushroom Chicken | 5.7 oz | 180,9,2,12,1,5,13,820
Black Pepper Chicken | 6.3 oz | 200,12,2,9,1,3,15,1070
Honey Sesame Chicken Breast | 6.2 oz | 420,20,5,44,2,19,16,540
String Bean Chicken Breast | 5.6 oz | 210,10,2,15,3,7,15,600
SweetFire Chicken Breast | 5.8 oz | 360,15,3,40,2,19,15,370
? General Tso’s Chicken | 1 entree | 330,13,3,37,1,18,18,890
# Main dishes
Broccoli Beef | 6.3 oz | 190,7,2,14,2,7,17,600
Beijing Beef | 5.6 oz | 480,27,5,46,2,21,14,600
Black Pepper Sirloin Steak | 5.9 oz | 200,8,2,15,1,8,17,560
? Black Pepper Angus Steak | 1 entree | 180,7,2,9,2,5,20,560
? Shanghai Angus Steak | 1 entree | 210,10,3,14,1,6,19,530
Honey Walnut Shrimp | 4.4 oz | 340,20,3,28,1,6,13,790
? Crispy Shrimp | 1 order | 260,14,3,20,0,1,14,520
Eggplant Tofu | 6.1 oz | 310,21,4,23,4,15,8,350
Super Greens, as an entree | 3.5 oz | 45,2,0,5,3,2,3,130
? Orange Chicken Bowl | 1 bowl | 870,23,5,137,1,19,30,820
? Teriyaki Chicken Bowl | 1 bowl | 680,13,3,94,1,7,43,1060
# Kids
Orange Chicken, Cub Meal size | 4 oz | 360,16,3,41,1,16,12,650
Grilled Teriyaki Chicken, Cub Meal size | 3.3 oz | 150,5,1,7,0,5,20,330
Broccoli Beef, Cub Meal size | 4.7 oz | 140,5,2,10,2,5,13,450
White Steamed Rice, Cub Meal size | 2.5 oz | 120,0,0,27,0,0,2,0
Chow Mein, Cub Meal size | 2.3 oz | 100,2,0,17,1,2,3,200
Super Greens, Cub Meal size | 2.6 oz | 45,2,1,4,2,2,2,170
# Sides
Chow Mein | 12 oz | 520,12,2,89,5,11,14,1040
Fried Rice | 12 oz | 610,13,3,109,3,2,15,810
White Steamed Rice | 12 oz | 570,0,0,129,0,0,11,0
Quinoa Fried Rice | 12 oz | 600,19,4,91,4,1,15,740
Chow Fun | 12 oz | 580,13,1,103,1,8,13,1570
Super Greens | 10 oz | 180,9,2,17,8,8,8,660
? Brown Steamed Rice | 1 side | 420,4,1,86,4,0,9,15
? Mixed Vegetables | 1 side | 80,1,0,15,6,5,4,530
Chicken Egg Roll | 1 roll | 200,10,2,20,2,2,6,340
Vegetable Spring Roll | 2 rolls | 240,14,2,24,2,0,4,560
Cream Cheese Rangoon | 3 pieces | 190,8,5,24,2,1,5,180
Chicken Potsticker | 3 pieces | 160,6,1.5,20,1,2,6,250
# Salads & soups
Hot & Sour Soup, cup | 12.2 oz | 140,4,1,16,1,4,9,1000
Hot & Sour Soup, bowl | 17.4 oz | 170,6,1,20,1,6,10,1260
? Wonton Soup | 1 bowl | 80,2,1,11,0,1,5,760
# Desserts & shakes
Fortune Cookie | 1 cookie | 20,0,0,5,0,2,0,0
? Apple Pie Roll | 1 roll | 300,14,3,42,1,19,3,250
# Drinks
Coca-Cola | 22 oz | 260,0,0,71,1,71,0,75
Coca-Cola Zero Sugar | 22 oz | 0,0,0,0,1,0,0,75
Diet Coke | 22 oz | 0,0,0,0,1,0,0,210
Dr Pepper | 22 oz | 260,0,0,72,1,70,0,80
Sprite | 22 oz | 250,0,0,67,1,67,0,125
Fanta Orange | 22 oz | 270,0,0,73,1,73,0,70
Barq’s Root Beer | 22 oz | 270,0,0,74,1,74,0,125
Minute Maid Lemonade | 22 oz | 240,0,0,63,1,63,0,180
Sweet Tea | 22 oz | 280,0,0,71,0,69,0,15
Black Tea | 22 oz | 5,0,0,2,0,0,0,20
# Sauces
Teriyaki Sauce | 1.8 oz | 70,0,0,16,0,14,0,380
Sweet & Sour Sauce | 1.8 oz | 70,0,0,21,0,20,0,120
Chili Sauce | 1 packet | 10,0,0,2,0,2,0,130
Soy Sauce | 1 packet | 5,0,0,0,0,0,0,380
Potsticker Sauce | 1 packet | 10,0,0,3,0,2,0,290
Hot Mustard | 1 packet | 10,1,0,0,0,0,0,115`, { src: 'https://www.pandaexpress.com/nutritioninformation' }],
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
Blackened Ranch Sauce | 1 packet | 200,21,3,2,0,1,1,360`, { unchecked: true }],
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
Sweet Tea | 1 large | 160,0,0,42,0,42,0,40`, { unchecked: true }],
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
Iced Lemon Loaf | 1 slice | 450,19,9,64,1,39,6,300`, { unchecked: true }],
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
Grilled Chicken Wrap | 1 wrap | 460,9,2,55,4,6,32,1350`, { unchecked: true, note: 'For a footlong, set servings to 2.' }],
  ['tacobell', 'Taco Bell', ['tbell'], `
# Tacos
Crunchy Taco | 1 taco | 170,9,4,13,3,0,7,310
Crunchy Taco Supreme | 1 taco | 190,10,4.5,16,3,1,8,320
Soft Taco, beef | 1 taco | 180,8,4,18,3,1,9,500
Soft Taco, chicken | 1 taco | 160,5,2.5,16,1,1,12,510
Soft Taco Supreme, beef | 1 taco | 200,9,5,21,3,2,9,520
Soft Taco Supreme, chicken | 1 taco | 180,6,3.5,19,2,2,12,520
Spicy Potato Soft Taco | 1 taco | 240,11,3,28,2,1,5,470
? Nacho Cheese Doritos Locos Taco | 1 taco | 170,10,4,12,3,1,8,360
Nacho Cheese Doritos Locos Taco Supreme | 1 taco | 190,11,4.5,15,3,2,8,380
? Double Stacked Taco | 1 taco | 320,16,5,34,4,2,11,600
Cantina Chicken Crispy Taco | 1 taco | 270,15,6,19,4,_,15,520
Cantina Chicken Soft Taco | 1 taco | 210,10,3.5,19,3,2,12,530
Tajín Taco | 1 taco | 210,12,4.5,16,4,3,8,690
Crispy Chicken Taco, avocado ranch | 1 taco | 260,12,3.5,27,3,2,11,680
Crispy Chicken Taco, creamy chipotle | 1 taco | 260,12,3.5,27,3,2,11,670
Chalupa Supreme, beef | 1 chalupa | 350,20,5,32,4,3,12,570
Chalupa Supreme, chicken | 1 chalupa | 330,17,3.5,30,3,3,15,580
Chalupa Supreme, steak | 1 chalupa | 340,18,4.5,30,3,4,15,590
Black Bean Chalupa Supreme | 1 chalupa | 340,17,3.5,36,7,4,10,450
Butter Chicken Chalupa | 1 chalupa | 350,19,5,30,3,4,14,580
Cheesy Gordita Crunch | 1 item | 480,26,10,44,6,4,20,830
Doritos Cheesy Gordita Crunch | 1 item | 480,26,10,43,5,4,20,890
Tajín Cheesy Gordita Crunch | 1 item | 460,22,9,45,6,7,19,1150
Cheesy Gordita Crunch Sliders, beef | 1 order | 350,19,7,30,5,3,15,750
Cheesy Gordita Crunch Sliders, chicken | 1 order | 340,18,6,28,4,3,18,700
Cheesy Gordita Crunch Sliders, steak | 1 order | 340,18,7,28,4,4,18,770
# Burritos
Bean Burrito | 1 burrito | 360,10,4.5,54,8,3,13,1080
Cheesy Bean and Rice Burrito | 1 burrito | 400,16,3.5,56,6,3,9,950
Beefy 5-Layer Burrito | 1 burrito | 490,18,8,65,7,4,17,1290
? Cheesy Double Beef Burrito | 1 burrito | 570,26,10,63,7,4,21,1330
Burrito Supreme, beef | 1 burrito | 390,14,6,52,8,4,16,1160
Burrito Supreme, chicken | 1 burrito | 370,11,5,49,6,4,19,1170
Burrito Supreme, steak | 1 burrito | 380,12,6,50,6,5,19,1180
Chicken Enchilada Burrito | 1 burrito | 370,11,5,50,4,3,18,1150
Chili Cheese Burrito (some areas) | 1 burrito | 380,17,9,41,4,2,15,970
Grilled Cheese Burrito, beef | 1 burrito | 690,36,15,68,7,4,25,1480
Grilled Cheese Burrito, chicken | 1 burrito | 670,33,13,66,6,4,28,1490
Grilled Cheese Burrito, steak | 1 burrito | 680,34,14,66,6,5,28,1500
Black Bean Grilled Cheese Burrito | 1 burrito | 680,33,13,72,9,5,23,1360
Cantina Chicken Burrito | 1 burrito | 530,28,9,44,5,4,24,1190
Crispy Chicken Burrito, avocado ranch | 1 burrito | 650,34,8,61,6,4,24,1500
Crispy Chicken Burrito, creamy chipotle | 1 burrito | 640,33,8,61,6,4,23,1450
Quesarito | 1 burrito | 570,24,12,67,5,4,20,1340
Ghost Pepper Quesarito | 1 burrito | 640,32,13,69,6,4,20,1410
# Nachos, quesadillas & more
Chips and Nacho Cheese | 1 order | 220,13,1.5,24,2,1,3,280
Loaded Beef Nachos | 1 order | 440,24,5,45,9,2,12,910
Nachos BellGrande, beef | 1 order | 730,38,6,81,13,4,17,1180
Nachos BellGrande, chicken | 1 order | 710,35,5,79,12,4,20,1190
Nachos BellGrande, steak | 1 order | 720,36,5,79,12,5,20,1200
Cheese Quesadilla | 1 quesadilla | 440,22,11,43,4,3,18,980
Chicken Quesadilla | 1 quesadilla | 490,23,11,44,4,3,26,1240
Cantina Chicken Rolled Quesadilla | 1 quesadilla | 570,28,13,46,5,3,33,1410
Birria Dipping Quesadilla | 1 quesadilla | 520,24,12,50,5,5,26,1410
Butter Chicken Quesadilla | 1 quesadilla | 510,25,13,46,4,5,25,1280
3-Cheese Chicken Flatbread Melt | 1 item | 320,14,6,30,3,4,20,750
Crunchwrap Supreme | 1 item | 530,20,7,74,6,6,15,1210
Black Bean Crunchwrap Supreme | 1 item | 520,17,5,78,8,6,13,1090
Crispy Chicken Crunchwrap | 1 item | 670,35,9,62,6,3,26,1610
Mexican Pizza | 1 pizza | 530,27,8,51,8,3,19,1000
Veggie Mexican Pizza | 1 pizza | 460,23,6,48,7,3,14,740
Stacker | 1 item | 390,17,8,43,4,3,17,1060
Cheesy Roll Up | 1 item | 170,8,5,18,1,1,8,420
Cantina Chicken Bowl | 1 bowl | 580,29,8,55,11,4,26,1320
Crispy Chicken Strips, 2 piece | 2 pieces | 230,11,1,19,3,0,14,710
Crispy Chicken Strips, 4 piece | 4 pieces | 460,22,2.5,39,5,0,28,1420
# Breakfast
? Cheesy Toasted Breakfast Burrito | 1 burrito | 350,16,5,38,2,3,13,900
? Grande Toasted Breakfast Burrito | 1 burrito | 570,30,11,51,4,3,23,1320
? Breakfast Quesadilla | 1 quesadilla | 510,25,14,41,3,4,28,1310
? Breakfast California Crunchwrap | 1 item | 640,38,12,53,5,3,21,1330
? Hash Brown | 1 hash brown | 160,11,1,14,1,0,1,280
# Sides
Nacho Fries | 1 regular | 350,21,2,36,3,1,4,790
Nacho Fries, large | 1 large | 500,29,2.5,52,5,1,6,1090
Shredded Beef Nacho Fries | 1 order | 480,30,4.5,42,5,3,13,1080
Supreme Nacho Fries | 1 order | 550,35,7,45,6,3,13,1240
Cheesy Fiesta Potatoes | 1 order | 240,12,1.5,29,3,1,3,520
Black Beans | 1 order | 50,1.5,0,7,4,0,3,140
Black Beans & Rice | 1 order | 160,4.5,0,25,5,_,4,370
Pintos N Cheese | 1 order | 170,6,3,19,7,1,9,680
? Cinnamon Twists | 1 order | 170,6,0.5,27,1,10,1,115
Cinnabon Delights, 2 pack | 2 pieces | 170,11,3.5,15,_,9,2,70
Caramel Apple Empanada | 1 empanada | 290,14,4.5,38,1,15,3,250
# Drinks
Baja Blast Freeze | 20 oz | 190,0,0,51,0,51,0,55
Blue Raspberry Freeze, 16 oz | 16 oz | 120,0,0,30,0,30,0,35
Blue Raspberry Freeze, 20 oz | 20 oz | 150,0,0,38,0,38,0,40
Wild Strawberry Freeze, 16 oz | 16 oz | 150,0,0,41,0,41,0,40
Wild Strawberry Freeze, 20 oz | 20 oz | 190,0,0,51,0,51,0,55
Caramel Dulce Churro Chiller, 16 oz | 16 oz | 560,22,14,86,0,84,8,400
Caramel Dulce Churro Chiller, 20 oz | 20 oz | 760,29,18,116,0,113,11,530
Cinnabon Delights Coffee, hot | 1 cup | 160,2,1.5,34,0,22,1,75
Cinnabon Delights Coffee, iced | 1 cup | 160,2,1.5,34,0,22,1,85
Hot Coffee with creamer | 1 cup | 45,1,0.5,8,0,7,_,10
Iced Coffee with creamer | 1 cup | 45,1,0.5,8,0,7,_,15
Orange Juice | 1 bottle | 140,0,0,33,_,28,2,20`, { src: 'https://www.nutritionix.com/taco-bell/menu/premium', dated: '2026-12-29' }],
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
New York Strip, 12 oz | 1 steak | 640,33,13,_,1,_,85,980
New York Strip, 16 oz | 1 steak | 850,44,17,2,2,3,114,1310
Porterhouse T-Bone | 1 steak | 1040,54,24,_,2,_,139,1440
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
? Pecan Waffle | 1 waffle | 560,33,11,58,4,16,10,870
? Chocolate Chip Waffle | 1 waffle | 520,24,12,71,3,28,9,870
? Blueberry Waffle | 1 waffle | 470,18,10,69,3,29,8,870
? All-Star Special | 1 plate | 1060,54,18,100,4,20,45,2650
? Bacon, Egg & Cheese Biscuit | 1 sandwich | 580,35,15,37,1,3,25,1660
? Sausage, Egg & Cheese Biscuit | 1 sandwich | 680,44,18,37,1,3,26,1790
? Hashbrown Bowl, Chicken Melt | 1 bowl | 635,28,10,55,3,3,38,1540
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
Grilled Biscuit | 1 biscuit | 300,15,9,34,1,2,5,800
? Hashbrowns, smothered | 1 order | 310,17,4,31,2,2,7,530
? Hashbrowns, covered | 1 order | 370,23,10,29,2,1,12,650
? Hashbrowns, all the way | 1 order | 490,29,11,40,3,3,20,1110
? Syrup | 1 order | 210,0,0,53,0,49,0,30
# Burgers
? Hamburger | 1 burger | 560,28,11,48,2,9,28,920
? Cheeseburger | 1 burger | 620,33,14,48,2,9,31,1150
? Texas Patty Melt | 1 sandwich | 710,40,16,54,2,5,35,1240
# Chicken
? Chicken Sandwich Deluxe | 1 sandwich | 590,27,5,57,2,7,30,1340
? Grilled Chicken Breast | 1 breast | 140,3,1,0,0,0,28,450
# Salads & soups
? Garden Salad | 1 salad | 35,0,0,7,2,4,2,60
? Grilled Chicken Salad | 1 salad | 230,8,2,14,3,5,28,660
? Bert’s Chili | 1 bowl | 280,12,5,23,4,4,22,1070`, { src: 'https://www.wafflehouse.com/wp-content/uploads/2026/05/Menu-Nutritionals-2026-05-05.pdf', dated: '2026-05-05' }],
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
Classic Chocolate Frosty | 1 medium | 390,11,7,61,1,52,12,230`, { unchecked: true }],
  ['whataburger', 'Whataburger', [], `
# Burgers
Whataburger | 1 burger | 590,25,8,62,4,12,29,1220
Double Meat Whataburger | 1 burger | 830,44,14,62,4,12,47,1470
Triple Meat Whataburger | 1 burger | 1070,63,21,62,4,12,65,1720
Jalapeño & Cheese Whataburger | 1 burger | 680,32,12,63,4,12,34,1800
Bacon & Cheese Whataburger | 1 burger | 750,37,13,62,4,12,39,1910
Avocado Bacon Burger | 1 burger | 820,52,15,52,4,7,37,1600
Whataburger Jr. | 1 burger | 310,11,3,37,2,6,14,750
Double Meat Whataburger Jr. | 1 burger | 420,20,6,37,2,6,23,870
Bacon & Cheese Whataburger Jr. | 1 burger | 400,18,7,37,2,6,21,1140
Whataburger Patty Melt | 1 sandwich | 940,61,21,45,1,6,49,1760
Mushroom Swiss Burger | 1 burger | 1110,70,23,61,3,11,56,1890
Sweet & Spicy Bacon Burger | 1 burger | 1080,62,23,69,3,18,60,2310
Green Chile Double | 1 burger | 980,57,21,61,3,12,54,1950
Jr. Whataburger Patty Melt | 1 sandwich | 640,37,11,45,1,6,28,1200
Jr. Mushroom Swiss Burger | 1 burger | 700,42,14,47,3,11,32,1380
Jr. Sweet & Spicy Bacon Burger | 1 burger | 600,33,13,42,1,11,32,1350
Jr. Green Chile Double | 1 burger | 540,30,12,37,1,7,28,1310
# Chicken
Whatachick’n Sandwich with Whatasauce | 1 sandwich | 540,22,10,54,3,10,32,960
Whatachick’n Sandwich with mayonnaise | 1 sandwich | 580,28,11,52,3,9,32,900
Grilled Chicken Sandwich with Whatasauce | 1 sandwich | 430,14,3.5,44,4,10,32,1030
Grilled Chicken Sandwich with mayonnaise | 1 sandwich | 470,20,4.5,42,4,9,32,980
Spicy Chicken Sandwich | 1 sandwich | 550,26,5,50,4,9,31,1490
Honey BBQ Chicken Strip Sandwich | 1 sandwich | 890,42,11,87,3,17,38,2430
Buffalo Ranch Chicken Strip Sandwich | 1 sandwich | 990,51,13,90,5,10,41,2790
Jr. Honey BBQ Chicken Strip Sandwich | 1 sandwich | 650,31,9,63,3,13,28,1840
Jr. Buffalo Ranch Chicken Strip Sandwich | 1 sandwich | 660,35,10,56,3,6,28,2040
Grilled Chicken Melt | 1 sandwich | 390,11,4,39,3,6,33,1330
Chicken Fajita Taco | 1 taco | 340,11,3.5,31,3,1,29,1200
Whatachick’n Strips, 3 piece | 3 strips | 460,27,4,30,1,1,24,1020
? Whatachick’n Strips, 4 piece | 4 strips | 660,33,7,53,1,1,40,2200
Whatachick’n Bites, 6 piece | 6 pieces | 390,19,2.5,25,2,1,30,780
Whatachick’n Bites, 9 piece | 9 pieces | 580,28,4,37,3,1,45,1160
Texas Toast (comes with strips and bites meals) | 1 slice | 160,7,1,21,0,2,3,220
# Sandwiches & wraps
Whatacatch Sandwich | 1 sandwich | 490,20,3,59,5,7,19,880
Grilled Veggie Wrap | 1 wrap | 330,18,4,38,6,4,7,800
# Kids
Justaburger | 1 burger | 300,11,3,35,1,5,14,740
Whatachick’n Strips, 2 piece | 2 strips | 300,18,2.5,20,0,0,16,680
Whatachick’n Bites, 4 piece | 4 pieces | 260,12,1.5,16,1,0,20,520
Grilled Cheese | 1 sandwich | 510,28,10,42,0,4,16,1300
# Breakfast
Breakfast On A Bun with bacon | 1 sandwich | 360,16,6,35,1,5,18,940
Breakfast On A Bun with sausage | 1 sandwich | 510,28,11,35,1,5,27,1190
Taquito with bacon & cheese | 1 taquito | 400,23,9,29,1,1,20,1050
Taquito with sausage & cheese | 1 taquito | 420,26,10,28,1,1,19,1050
Taquito with potato & cheese | 1 taquito | 440,25,8,38,2,1,17,1100
Taquito with chorizo & cheese | 1 taquito | 450,28,11,28,2,1,19,1060
Taquito with bacon | 1 taquito | 360,20,7,29,1,1,17,830
Biscuit Sandwich with bacon | 1 sandwich | 490,31,15,35,1,3,18,1210
Biscuit Sandwich with sausage | 1 sandwich | 640,44,20,35,1,3,27,1460
Jalapeño Cheddar Biscuit Sandwich with bacon | 1 sandwich | 500,32,16,31,2,0,19,1300
Jalapeño Cheddar Biscuit Sandwich with sausage | 1 sandwich | 640,45,21,31,0,2,28,1550
Honey Butter Chicken Biscuit | 1 biscuit | 580,36,12,52,2,10,13,990
Buttermilk Biscuit | 1 biscuit | 310,17,9,34,1,3,5,600
Biscuit with bacon | 1 biscuit | 360,21,11,35,1,3,8,810
Biscuit with sausage | 1 biscuit | 510,34,16,35,1,3,17,1060
Biscuit with egg & cheese | 1 biscuit | 440,27,14,35,1,3,14,1000
Biscuit & Gravy | 1 order | 490,30,14,49,1,5,8,1530
Jalapeño Cheddar Biscuit | 1 biscuit | 310,18,10,30,0,0,6,690
Jalapeño Cheddar Biscuit & Gravy | 1 order | 490,31,16,44,2,4,9,1620
Pancake Platter with bacon | 1 platter | 680,21,7,109,3,33,12,1560
Pancake Platter with sausage | 1 platter | 830,33,12,109,3,33,21,1810
Breakfast Platter with bacon | 1 platter | 600,38,16,39,1,5,28,1120
Breakfast Platter with sausage | 1 platter | 750,50,21,39,1,5,37,1370
Cinnamon Roll | 1 roll | 580,16,9,103,2,59,8,1330
? Breakfast Burger with Egg | 1 burger | 590,27,10,57,3,10,30,1270
? Breakfast Bowl | 1 bowl | 660,39,16,35,2,3,40,1540
? Hash Brown Sticks | 1 order | 190,10,2,22,2,0,3,360
# Salads & soups
Apple & Cranberry Salad with grilled chicken | 1 salad | 380,12,7,38,6,27,33,780
Apple & Cranberry Salad with Whatachick’n | 1 salad | 490,20,13,47,4,27,34,710
Apple & Cranberry Salad with spicy chicken | 1 salad | 500,21,8,49,6,28,31,1050
Cobb Salad | 1 salad | 300,21,10,8,0,3,20,610
Cobb Salad with grilled chicken | 1 salad | 430,23,11,10,3,3,44,1160
Cobb Salad with Whatachick’n | 1 salad | 540,31,17,20,2,3,45,1090
Cobb Salad with spicy chicken | 1 salad | 550,32,12,21,3,4,43,1420
Garden Salad | 1 salad | 160,10,6,10,5,4,10,220
Garden Salad with grilled chicken | 1 salad | 290,12,7,12,6,4,34,770
Garden Salad with Whatachick’n | 1 salad | 400,20,13,22,5,4,35,700
Garden Salad with spicy chicken | 1 salad | 400,21,8,22,4,5,32,1070
# Sides
French Fries, small | 1 small | 270,14,2,34,3,0,3,170
French Fries, medium | 1 medium | 400,21,3,51,4,1,4,260
French Fries, large | 1 large | 530,28,3.5,68,6,1,6,350
Onion Rings, medium | 1 medium | 300,17,2.5,33,4,2,4,430
Onion Rings, large | 1 large | 450,25,3.5,49,6,3,7,650
Apple Slices | 1 order | 30,0,0,8,1,6,0,0
# Desserts & shakes
Hot Apple Pie | 1 pie | 270,14,5,34,2,7,3,260
Hot Lemon Pie | 1 pie | 320,16,5,41,3,12,4,230
Chocolate Chunk Cookie | 1 cookie | 230,11,6,32,1,18,2,190
Sugar Cookie | 1 cookie | 230,10,5,34,0,17,3,210
Fruit Chews | 1 pack | 80,0,0,19,0,11,1,20
Chocolate Shake, small | 16 oz | 440,11,6,80,0,78,10,390
Chocolate Shake, medium | 20 oz | 560,14,8,102,0,100,13,490
Chocolate Shake, large | 32 oz | 890,23,13,159,0,159,20,790
Strawberry Shake, small | 16 oz | 450,11,6,80,0,80,9,370
Strawberry Shake, medium | 20 oz | 560,14,8,103,0,103,12,460
Strawberry Shake, large | 32 oz | 890,22,13,160,0,160,19,750
Vanilla Shake, small | 16 oz | 410,12,7,69,0,69,10,390
Vanilla Shake, medium | 20 oz | 510,15,9,86,0,86,13,490
Vanilla Shake, large | 32 oz | 820,24,14,137,0,137,21,790
Dr Pepper Shake, small | 16 oz | 430,11,6,78,0,78,9,390
Dr Pepper Shake, medium | 20 oz | 550,14,8,100,0,99,12,460
# Drinks
Sweet Tea, small | 20 oz | 280,0,0,72,0,70,0,15
Sweet Tea, medium | 32 oz | 440,0,0,115,0,113,0,25
Sweet Tea, large | 44 oz | 610,0,0,158,0,155,0,35
Unsweet Tea, medium | 32 oz | 10,0,0,3,0,0,0,30
Coffee, medium | 16 oz | 5,0,0,0,0,0,1,10
Coca-Cola, small | 20 oz | 250,0,0,67,0,67,0,65
Coca-Cola, medium | 32 oz | 390,0,0,107,0,107,0,105
Coca-Cola, large | 44 oz | 540,0,0,147,0,147,0,150
Dr Pepper, small | 20 oz | 240,0,0,65,0,64,0,25
Dr Pepper, medium | 32 oz | 380,0,0,104,0,102,0,40
Dr Pepper, large | 44 oz | 530,0,0,143,0,140,0,60
Sprite, small | 20 oz | 230,0,0,62,0,62,0,120
Sprite, medium | 32 oz | 370,0,0,99,0,99,0,190
Orange Juice | 11.5 oz | 160,0,0,37,0,33,2,0
1% Milk | 8 oz | 110,2.5,1.5,13,0,12,9,130
1% Chocolate Milk | 8 oz | 160,2.5,1.5,27,0,25,8,220
# Sauces
Fancy Ketchup | 1 cup | 35,0,0,8,0,6,0,340
Spicy Ketchup | 1 cup | 30,0,0,7,0,6,0,400
Picante Sauce | 1 cup | 5,0,0,1,0,1,0,170
Buttermilk Ranch | 1 order | 240,25,4.5,3,0,2,1,500
Jalapeño Ranch | 1 order | 280,30,5,2,0,1,0,580
Honey Mustard | 1 order | 200,16,2.5,15,0,13,1,300
Honey BBQ Sauce | 1 order | 90,0,0,22,0,19,0,650
Honey Butter Sauce | 1 order | 300,24,4,20,0,19,0,180
Creamy Pepper Sauce | 1 order | 240,24,4,4,0,3,1,550
Buffalo Sauce | 1 order | 25,1.5,0,3,1,1,0,1510
Cream Gravy | 1 order | 60,3,1.5,8,0,1,0,410
Thousand Island Dressing | 1 order | 260,25,4,8,0,7,1,540
Balsamic Vinaigrette | 1 order | 180,15,2.5,10,0,9,0,480
Low-Fat Herb Vinaigrette | 1 order | 35,0.5,0,7,0,6,0,470
Pancake Syrup | 1 order | 160,0,0,39,0,21,0,0`, { src: 'https://wbimageserver.whataburger.com/Nutrition.pdf' }],
];

const parse = (raw: string, un?: boolean) => {
  const sections: Restaurant['sections'] = [];
  for (const line of raw.trim().split('\n')) {
    if (line.startsWith('# ')) { sections.push({ name: line.slice(2), items: [] }); continue; }
    const mark = line.startsWith('? ') || line.startsWith('+ ') ? line[0] : '';
    const [name, serving, nums] = line.slice(mark ? 2 : 0).split(' | ');
    const [cal, fat, sat, carbs, fiber, sugar, protein, sodium] = nums.split(',').map((x) => (x === '_' ? undefined : +x));
    sections[sections.length - 1].items.push({ name, serving, cal, fat, sat, carbs, fiber, sugar, protein, sodium, unchecked: mark === '?' || (!!un && mark !== '+') });
  }
  return sections;
};
export const RESTAURANTS: Restaurant[] = RAW.map(([id, name, aka, raw, info]) => ({ id, name, aka, ...info, sections: parse(raw, info.unchecked) }));

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '');
// "Chili's", "chilis" and "Texas roadhouse" all find the right place
export const findRestaurant = (s: string) => { const q = plain(s); return q ? RESTAURANTS.find((r) => plain(r.name) === q || r.aka.includes(q)) : undefined; };
export const matchRestaurants = (s: string) => { const q = plain(s); return q ? RESTAURANTS.filter((r) => plain(r.name).includes(q) || r.aka.some((a) => a.startsWith(q))) : RESTAURANTS; };
