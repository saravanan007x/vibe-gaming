import { Gamepad2, Glasses, Gauge, Users, DoorOpen, Trophy, Cake, Swords } from 'lucide-react'

export const media = (name: string) => import.meta.env.BASE_URL + 'media/' + name + '.webp'

export const experiences = [
  { id: 'playstation', title: 'PlayStation', category: 'CONSOLE GAMING', image: 'playstation', alt: 'White PlayStation 5 console and controller', icon: Gamepad2, position: '50% 56%' },
  { id: 'vr', title: 'Virtual Reality', category: 'IMMERSIVE GAMING', image: 'virtual-reality', alt: 'VR player surrounded by neon blue curves', icon: Glasses, position: '61% 46%' },
  { id: 'racing', title: 'Racing Sims', category: 'SIM RACING', image: 'racing', alt: 'Hands on a racing simulator steering wheel', icon: Gauge, position: '54% 47%' },
  { id: 'multiplayer', title: 'Multiplayer', category: 'GROUP GAMING', image: 'multiplayer', alt: 'Friends on a sofa playing with game controllers', icon: Users, position: '55% 52%' },
  { id: 'private', title: 'Private Rooms', category: 'PRIVATE GAMING', image: 'private-room', alt: 'Two players in a neon-lit gaming lounge', icon: DoorOpen, position: '46% 49%' },
]

export const events = [
  { title: 'Birthday Parties', icon: Cake, detail: 'Get your friends together for a birthday built around the games you love.' },
  { title: 'Tournaments', icon: Trophy, detail: 'Bring your competitive streak to a tournament or ask about hosting a bracket.' },
  { title: 'Group Celebrations', icon: Users, detail: 'Plan a group gaming session for friends, family or your team.' },
  { title: 'Gaming Competitions', icon: Swords, detail: 'Organize a head-to-head showdown across the arena’s gaming experiences.' },
]

export const bookingActivities = [...experiences.map(({ title }) => title), ...events.map(({ title }) => title)]
export const email = (import.meta.env.VITE_BOOKING_EMAIL ?? '').trim()
export const instagram = (import.meta.env.VITE_INSTAGRAM_URL ?? '').trim()
export const discord = (import.meta.env.VITE_DISCORD_URL ?? '').trim()
export const contactLinks = [
  { label: 'Instagram', href: instagram },
  { label: 'Discord', href: discord },
].filter(({ href }) => /^https:\/\//i.test(href))

export const consoles = [
  { short: 'PS1', title: 'PlayStation 1', image: 'ps1', alt: 'Original grey PlayStation with its matching controller', copy: 'Go back to the beginning. Revisit the classics and the early 3D worlds that defined a generation.' },
  { short: 'PS3', title: 'PlayStation 3', image: 'ps3', alt: 'Black PlayStation 3 console and DualShock controller', copy: 'Step into the HD era, revisit a favorite and share the couch for a throwback session.' },
  { short: 'PS4', title: 'PlayStation 4', image: 'ps4', alt: 'Black PlayStation 4 console and DualShock 4 controller', copy: 'Jump into cinematic adventures, familiar multiplayer favorites and one more round with friends.' },
  { short: 'PS5', title: 'PlayStation 5', image: 'playstation', alt: 'White PlayStation 5 console and DualSense controller', copy: 'Get hands-on with the DualSense and jump into the newest generation of PlayStation gaming.' },
]

export const gallery = [
  { image: 'arena', title: 'Gaming arena', alt: 'Rows of gaming stations lit with blue and pink lights' },
  { image: 'dualsense', title: 'Console detail', alt: 'Close-up of a white DualSense controller' },
  { image: 'vr-player', title: 'A new field of view', alt: 'Player leaning forward in a VR headset' },
  { image: 'gaming-rig', title: 'RGB setup', alt: 'Custom gaming PC and RGB lighting' },
  { image: 'party', title: 'Game night', alt: 'Friends gathered on a sofa playing video games' },
  { image: 'tournament', title: 'The winning moment', alt: 'A group of players celebrating in a gaming room' },
]
