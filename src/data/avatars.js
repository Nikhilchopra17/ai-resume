export const AVATAR_LIST = [
  { id: 'avatar_1', label: 'Alex (Minimal)', src: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Alex&backgroundColor=b6e3f4' },
  { id: 'avatar_2', label: 'Morgan (Slate)', src: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Morgan&backgroundColor=c0aede' },
  { id: 'avatar_3', label: 'Jordan (Warm)', src: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Jordan&backgroundColor=ffd5dc' },
  { id: 'avatar_4', label: 'Taylor (Nordic)', src: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Taylor&backgroundColor=d1d4f9' },
  { id: 'avatar_5', label: 'Casey (Ochre)', src: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Casey&backgroundColor=ffdfbf' },
  { id: 'avatar_6', label: 'Riley (Indigo)', src: 'https://api.dicebear.com/9.x/notionists/svg?seed=Riley&backgroundColor=e0f2fe' },
  { id: 'avatar_7', label: 'Sam (Sage)', src: 'https://api.dicebear.com/9.x/notionists/svg?seed=Sam&backgroundColor=dcfce7' },
  { id: 'avatar_8', label: 'Jamie (Ember)', src: 'https://api.dicebear.com/9.x/notionists/svg?seed=Jamie&backgroundColor=fee2e2' },
  { id: 'avatar_9', label: 'Rowan (Sand)', src: 'https://api.dicebear.com/9.x/notionists/svg?seed=Rowan&backgroundColor=fef3c7' },
  { id: 'avatar_10', label: 'Avery (Botanical)', src: 'https://api.dicebear.com/9.x/bottts/svg?seed=Avery&backgroundColor=b6e3f4' },
  { id: 'avatar_11', label: 'Quinn (Cyber)', src: 'https://api.dicebear.com/9.x/bottts/svg?seed=Quinn&backgroundColor=c0aede' },
  { id: 'avatar_12', label: 'Dakota (Classic)', src: 'https://api.dicebear.com/9.x/bottts/svg?seed=Dakota&backgroundColor=d1d4f9' },
]

export const getAvatarSrc = (avatarId) => {
  const found = AVATAR_LIST.find(item => item.id === avatarId)
  return found ? found.src : AVATAR_LIST[0].src
}