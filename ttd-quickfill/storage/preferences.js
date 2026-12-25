export const languages=['en','te','hi'];
export const themes=['light','dark','system'];
export const defaults = { category: 'pilgrim', rememberCategory: true, largerText: false, language:'en',theme:'light',compact:false,setupComplete:false };

export async function readPreferences(categories) {
  const { preferences: saved } = await chrome.storage.local.get('preferences');
  const rememberCategory = saved?.rememberCategory !== false;
  return {
    category: rememberCategory && categories.includes(saved?.category) ? saved.category : defaults.category,
    rememberCategory,
    largerText: saved?.largerText === true,
    language: languages.includes(saved?.language)?saved.language:defaults.language,
    theme: themes.includes(saved?.theme)?saved.theme:defaults.theme,
    compact:saved?.compact===true,
    setupComplete:saved?.setupComplete===true
  };
}

export function savePreferences(state) {
  const preferences = {category:['pilgrim','srivani','srivari','group'].includes(state?.category)?state.category:defaults.category,rememberCategory:state?.rememberCategory!==false,largerText:state?.largerText===true,language:languages.includes(state?.language)?state.language:defaults.language,theme:themes.includes(state?.theme)?state.theme:defaults.theme,compact:state?.compact===true,setupComplete:state?.setupComplete===true};
  if (!preferences.rememberCategory) delete preferences.category;
  return chrome.storage.local.set({ preferences });
}
