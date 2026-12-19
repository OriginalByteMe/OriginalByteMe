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
    { name: '3D printer', note: 'I like turning CAD sketches into objects I can hold.', pin: [321, 210, -170], stand: [194, -23] },
    { name: 'Kuala Lumpur', note: 'I’m based in Kuala Lumpur, Malaysia. Spot the twin towers?', pin: [-344, 316, 85], stand: [-126, -30] },
  ] },
  { name: 'Work', scale: .74, angle: -.25, exhibits: [
    { name: 'Supa', note: 'I built tools to label training data and compare AI models.', pin: [-279, 299, 5], stand: [-118, 194] },
    { name: 'MerchantSpring', note: 'I use AI to help sellers make sense of marketplace data.', pin: [57, 287, 14], stand: [130, 184] },
    { name: 'Bowiq', note: 'I design and 3D print light fixtures for different spaces.', pin: [301, 296, 0], stand: [315, 180] },
  ] },
  { name: 'Workshop', scale: .68, angle: -.18, exhibits: [
    { name: 'Print bed', note: 'I’m printing a mechanical glove, one layer at a time.', pin: [-323, 193, -115], stand: [-104, 158] },
    { name: 'Repair bay', note: 'I’ve got a robot on the hoist. Time to fix that arm!', pin: [94, 194, -74], stand: [-144, 60] },
    { name: 'Boxing ring', note: 'My little sparring partner is learning to box with a robot coach.', pin: [309, 182, 47], stand: [102, 168] },
    { name: 'Flight test', note: 'Those drones are circling my workshop’s power core.', pin: [-148, 361, -101], stand: [-62, 126] },
    { name: 'Exosuit', note: 'That’s my powered suit. The tricky part is getting the joints to fit.', pin: [316, 294, -171], stand: [82, 153] },
  ] },
  { name: 'Home lab', scale: .78, angle: 0, exhibits: [
    { name: 'Proxmox', note: 'I use Proxmox to run several virtual machines on one server.', pin: [-288, 301, 86], stand: [-86, 116] },
    { name: 'Docker', note: 'I used Docker for my AI Image Cutout Tool and LLM Comparison app.', pin: [80, 275, -216], stand: [-44, -40] },
    { name: 'Unraid', note: 'I use Unraid for storage and self-hosted services at home.', pin: [288, 301, 86], stand: [86, 116] },
  ] },
  { name: 'Mailbox', scale: .94, angle: -.45, exhibits: [
    { name: 'Mailbox', note: 'Send me an email, find me on LinkedIn or check out my GitHub!', pin: [264, 207, 51], stand: [0, 67] },
  ] },
];
