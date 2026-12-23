export const defaults = { category: 'pilgrim', rememberCategory: true, largerText: false };

export async function readPreferences(categories) {
  const { preferences: saved } = await chrome.storage.local.get('preferences');
  const rememberCategory = saved?.rememberCategory !== false;
  return {
    category: rememberCategory && categories.includes(saved?.category) ? saved.category : defaults.category,
    rememberCategory,
    largerText: saved?.largerText === true
  };
}

export function savePreferences(state) {
  const preferences = { ...state };
  if (!preferences.rememberCategory) delete preferences.category;
  return chrome.storage.local.set({ preferences });
}
