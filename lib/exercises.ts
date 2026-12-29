// The exercise list. Add a line's name to a section below and it shows up in search, A to Z.
// how: which boxes the form shows
//   lift = sets, reps, weight · body = sets, reps · cardio = time, distance · foot = time, steps, distance · gentle = time, sets, reps · interval = rounds
// kind: the older, broader name saved with each entry
export type How = 'lift' | 'body' | 'cardio' | 'foot' | 'gentle' | 'interval';
export type Section = 'gentle' | 'body' | 'dumbbell' | 'machine' | 'gear' | 'cardio' | 'out' | 'interval';
export type Exercise = { name: string; sec: Section; how: How; kind: string; time?: boolean };

export const SECTIONS: [Section, string][] = [
  ['gentle', 'Gentle'], ['body', 'No equipment'], ['dumbbell', 'Dumbbells'], ['machine', 'Workout machines'],
  ['gear', 'Barbells & other gear'], ['cardio', 'Cardio machines'], ['out', 'Outdoors, sports & classes'], ['interval', 'Interval training'],
];
const L = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);
const mk = (sec: Section, how: How, kind: string, list: string, time = false): Exercise[] => L(list).map((name) => ({ name, sec, how, kind, ...(time ? { time } : {}) }));

export const EXERCISES: Exercise[] = [
  // Gentle: seated moves, stretches, yoga, slow walking
  ...mk('gentle', 'gentle', 'Yoga or stretching', `Chair ankle circles, Chair arm circles, Chair arm raises, Chair cat-cow, Chair heel raises, Chair knee extensions, Chair marching, Chair punches, Chair seated twist, Chair shoulder rolls, Chair side bends, Chair sit-to-stand, Chair toe taps, Chair yoga, Seated leg lifts, Standing balance hold, Wall push-ups, Heel-to-toe walk, Tai chi, Breathing and gentle movement`),
  ...mk('gentle', 'gentle', 'Yoga or stretching', `Calf stretch, Chest stretch, Full-body stretch, Hamstring stretch, Hip flexor stretch, Knee-to-chest stretch, Lower back stretch, Neck stretch, Quad stretch, Shoulder stretch, Side stretch, Triceps stretch, Upper back stretch, Wrist stretch, Butterfly stretch, Figure-four stretch`, true),
  ...mk('gentle', 'gentle', 'Yoga or stretching', `Yoga (gentle), Yoga (flow), Yoga: Cat-cow, Yoga: Child’s pose, Yoga: Cobra, Yoga: Corpse pose, Yoga: Downward dog, Yoga: Legs up the wall, Yoga: Mountain pose, Yoga: Seated forward fold, Yoga: Tree pose, Yoga: Warrior pose`, true),
  ...mk('gentle', 'foot', 'Walking', 'Slow walking'),
  // No equipment
  ...mk('body', 'body', 'Strength training', `Push-ups, Knee push-ups, Incline push-ups, Decline push-ups, Diamond push-ups, Wide push-ups, Sit-ups, Crunches, Bicycle crunches, Reverse crunches, Side crunches, Pull-ups, Chin-ups, Dips, Squats, Jump squats, Sumo squats, Split squats, Pistol squats, Lunges, Reverse lunges, Side lunges, Walking lunges, Jumping lunges, Glute bridges, Single-leg glute bridges, Calf raises, Donkey kicks, Fire hydrants, Leg raises, Hanging leg raises, Flutter kicks, Scissor kicks, Russian twists, V-ups, Toe touches, Heel touches, Dead bugs, Bird dogs, Supermans, Inchworms, Bear crawls, Crab walks, Burpees, Mountain climbers, Jumping jacks, High knees, Butt kicks, Tuck jumps, Star jumps, Skaters, Broad jumps, Step-ups, Plank shoulder taps, Triceps dips on a bench, Good mornings`),
  ...mk('body', 'body', 'Strength training', `Wall sit, Plank, Side plank, Reverse plank, Hollow body hold, Dead hang, L-sit, Squat hold, Glute bridge hold, Handstand hold`, true),
  // Dumbbells
  ...mk('dumbbell', 'lift', 'Strength training', `Dumbbell arnold press, Dumbbell bench press, Dumbbell bent-over row, Dumbbell biceps curl, Dumbbell calf raise, Dumbbell chest fly, Dumbbell concentration curl, Dumbbell deadlift, Dumbbell farmer’s carry, Dumbbell floor press, Dumbbell front raise, Dumbbell front squat, Dumbbell goblet squat, Dumbbell hammer curl, Dumbbell hip thrust, Dumbbell incline press, Dumbbell kickback, Dumbbell lateral raise, Dumbbell lunge, Dumbbell pullover, Dumbbell rear delt fly, Dumbbell renegade row, Dumbbell Romanian deadlift, Dumbbell shoulder press, Dumbbell shrug, Dumbbell side bend, Dumbbell single-arm row, Dumbbell snatch, Dumbbell split squat, Dumbbell step-up, Dumbbell thruster, Dumbbell triceps extension, Dumbbell upright row, Dumbbell wrist curl`),
  // Strength machines, the kinds found at Planet Fitness, Crunch and Anytime Fitness
  ...mk('machine', 'lift', 'Strength training', `Abdominal crunch machine, Assisted dip machine, Assisted pull-up machine, Back extension machine, Biceps curl machine, Cable biceps curl, Cable chest fly, Cable crossover, Cable crunch, Cable face pull, Cable kickback, Cable lateral raise, Cable row, Cable triceps pushdown, Cable woodchop, Calf raise machine, Chest press machine, Glute drive machine, Glute kickback machine, Hack squat machine, Hip abductor machine, Hip adductor machine, Incline chest press machine, Lat pulldown, Leg curl (lying), Leg curl (seated), Leg extension machine, Leg press, Low row machine, Pallof press, Pec fly machine, Preacher curl machine, Rear delt machine, Rope triceps extension, Seated dip machine, Seated row machine, Shoulder press machine, Smith machine bench press, Smith machine calf raise, Smith machine lunge, Smith machine shoulder press, Smith machine squat, Torso rotation machine, Triceps extension machine`),
  // Barbells and other gear
  ...mk('gear', 'lift', 'Strength training', `Barbell back squat, Barbell bench press, Barbell biceps curl, Barbell clean and jerk, Barbell close-grip bench press, Barbell deadlift, Barbell front squat, Barbell hip thrust, Barbell incline bench press, Barbell lunge, Barbell overhead press, Barbell power clean, Barbell Romanian deadlift, Barbell row, Barbell shrug, Barbell snatch, Barbell sumo deadlift, Barbell upright row, EZ bar curl, EZ bar skull crusher, Trap bar deadlift, Kettlebell carry, Kettlebell clean, Kettlebell deadlift, Kettlebell goblet squat, Kettlebell press, Kettlebell row, Kettlebell swing, Kettlebell Turkish get-up, Medicine ball chest pass, Medicine ball slam, Medicine ball twist, Wall balls, Weighted pull-ups, Weighted dips, Weighted plank, Plate raise, Sled push, Sled pull`),
  ...mk('gear', 'body', 'Strength training', `Resistance band bridge, Resistance band chest press, Resistance band curl, Resistance band pull-apart, Resistance band row, Resistance band side walk, Resistance band squat, Resistance band triceps extension, TRX chest press, TRX plank, TRX row, TRX squat, Bosu ball squat, Bosu ball push-ups, Stability ball crunch, Stability ball hamstring curl, Ab wheel rollout, Battle ropes, Box jumps, Jump rope, Foam rolling`),
  // Cardio machines
  ...mk('cardio', 'cardio', 'Cycling', `Air bike, Recumbent bike, Spin bike, Stationary bike (upright)`),
  ...mk('cardio', 'cardio', 'Other', `Arc trainer, Arm bike, Elliptical, Rowing machine, Ski machine`),
  ...mk('cardio', 'foot', 'Other', `Stair climber, Stair stepper`),
  ...mk('cardio', 'foot', 'Walking', `Treadmill walk, Treadmill incline walk, Walking pad`),
  ...mk('cardio', 'foot', 'Running', `Treadmill jog, Treadmill run`),
  // Outdoors, sports and classes
  ...mk('out', 'foot', 'Walking', `Walking, Dog walking, Power walking, Stroller walk`),
  ...mk('out', 'foot', 'Running', `Outdoor jogging, Outdoor running, Trail running, Running, Track running`),
  ...mk('out', 'foot', 'Hiking', `Hiking, Backpacking, Rucking, Snowshoeing`),
  ...mk('out', 'cardio', 'Cycling', `Biking, Mountain biking, Cycling`),
  ...mk('out', 'cardio', 'Swimming', `Swimming, Swimming laps, Water aerobics, Water walking`),
  ...mk('out', 'cardio', 'Dancing', `Dancing, Zumba, Ballet, Line dancing`),
  ...mk('out', 'cardio', 'Sports', `Badminton, Baseball, Basketball, Bowling, Boxing, Cricket, Disc golf, Football, Golf, Gymnastics, Hockey, Horseback riding, Ice skating, Kickball, Kickboxing, Martial arts, Pickleball, Racquetball, Rock climbing, Roller skating, Rugby, Skateboarding, Skiing, Snowboarding, Soccer, Softball, Table tennis, Tennis, Track and field, Volleyball, Wrestling`),
  ...mk('out', 'cardio', 'Other', `Barre class, Bootcamp class, Canoeing, Cleaning the house, CrossFit, Gardening, Kayaking, Mowing the lawn, Paddleboarding, Pilates, Playing with kids, Rowing (on water), Spin class, Step aerobics, Surfing, Yard work`),
  ...mk('out', 'foot', 'Other', `Stairs`),
  // Interval training
  ...mk('interval', 'interval', 'Other', `HIIT workout, Tabata, Sprint intervals, Run-walk intervals, Bike intervals, Rowing intervals, Swimming intervals, Jump rope intervals, Circuit training, 30-minute circuit, EMOM, AMRAP`),
];
export const AZ = [...EXERCISES].sort((a, b) => a.name.localeCompare(b.name, 'en'));
export const findExercise = (name?: string) => EXERCISES.find((x) => x.name === name);
// "pushups", "push ups" and "push-ups" all match
export const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '');
export const searchExercises = (q: string, from: Exercise[]) => { const words = q.trim().split(/\s+/).map(plain).filter(Boolean), all = plain(q); return all ? from.filter((x) => { const p = plain(x.name); return p.includes(all) || words.every((w) => p.includes(w)); }) : from; };

// 1 to 10, then by 5s. Dumbbells stop at 150; machines and barbells go to 600.
export const weights = (max: number) => [...Array.from({ length: 10 }, (_, i) => i + 1), ...Array.from({ length: (max - 10) / 5 }, (_, i) => 15 + i * 5)];
