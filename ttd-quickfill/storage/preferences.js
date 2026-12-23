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
  const preferences = {category:['pilgrim','srivani','srivari','group'].includes(state?.category)?state.category:defaults.category,rememberCategory:state?.rememberCategory!==false,largerText:state?.largerText===true};
  if (!preferences.rememberCategory) delete preferences.category;
  return chrome.storage.local.set({ preferences });
}
