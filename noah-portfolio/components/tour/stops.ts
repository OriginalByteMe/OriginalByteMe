type Stop = {
  name: string;
  angle: number;
  scale: number;
  exhibits: {
    name: string;
    note: string;
    pin: [number, number, number];
    stand: [number, number];
  }[];
};

export const stops: Stop[] = [
  { name: 'Office', scale: 1.04, angle: -.56, exhibits: [
    { name: 'Desk', note: 'I build software from the data pipeline to the screen.', pin: [-108, 177, 171], stand: [0, 0] },
    { name: '3D printer', note: 'I like turning CAD sketches into objects I can hold.', pin: [302, 211, -170], stand: [194, -23] },
    { name: 'Kuala Lumpur', note: 'I’m based in Kuala Lumpur, Malaysia. Spot the twin towers?', pin: [-344, 316, 85], stand: [-126, -30] },
  ] },
  { name: 'Work', scale: .97, angle: -.22, exhibits: [
    { name: 'Supa', note: 'I built tools to label training data and compare AI models.', pin: [-435, 435, -45], stand: [-310, 333] },
    { name: 'MerchantSpring', note: 'I use AI to help sellers make sense of marketplace data.', pin: [93, 506, -44], stand: [108, 335] },
    { name: 'Bowiq', note: 'I design and 3D print light fixtures for different spaces.', pin: [447, 418, -45], stand: [224, 340] },
  ] },
  { name: 'Workshop', scale: 1.09, angle: -.14, exhibits: [
    { name: 'Print bed', note: 'I’m printing the Infinity Gauntlet, one layer at a time.', pin: [-494, 304, -139], stand: [-203, 266] },
    { name: 'Repair bay', note: 'My next repair job is a robot arm. Hold still, Soundwave!', pin: [143, 351, -96], stand: [-229, 82] },
    { name: 'Boxing ring', note: 'That’s Noisy Boy teaching a kid how to box.', pin: [475, 154, 64], stand: [157, 246] },
    { name: 'Flight test', note: 'Those drones are circling my workshop’s power core.', pin: [-335, 506, -190], stand: [-223, 194] },
    { name: 'Exosuit', note: 'I keep the Iron Man suit beside the repair bay.', pin: [479, 434, -244], stand: [119, 191] },
  ] },
  { name: 'Server aisle', scale: .88, angle: -.14, exhibits: [
    { name: 'Proxmox', note: 'I use Proxmox to run several virtual machines on one server.', pin: [660, 309, 51], stand: [810, 201] },
    { name: 'Docker', note: 'I used Docker for my AI Image Cutout Tool and LLM Comparison app.', pin: [865, 450, -132], stand: [871, -117] },
    { name: 'Unraid', note: 'I use Unraid for storage and self-hosted services at home.', pin: [1070, 309, 51], stand: [943, 201] },
  ] },
  { name: 'Mailbox', scale: .94, angle: -.45, exhibits: [
    { name: 'Mailbox', note: 'Send me an email, find me on LinkedIn or check out my GitHub!', pin: [264, 207, 51], stand: [0, 67] },
  ] },
];
