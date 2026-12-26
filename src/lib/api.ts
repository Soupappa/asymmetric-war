const storageKey = (file: string) => `asymmetric-war-data:${file}`;

// The published build is static. The file-writing API belongs to the dev server.
export async function fetchJsonData<T>(file: string): Promise<T | null> {
  try {
    if (import.meta.env.PROD) {
      const saved = localStorage.getItem(storageKey(file));
      return saved === null ? null : JSON.parse(saved) as T;
    }

    const res = await fetch(`/api/data/${file}`);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error(`Error fetching ${file}:`, err);
    return null;
  }
}

export async function saveJsonData(file: string, data: unknown): Promise<boolean> {
  try {
    if (import.meta.env.PROD) {
      if (data === null) localStorage.removeItem(storageKey(file));
      else localStorage.setItem(storageKey(file), JSON.stringify(data));
      return true;
    }

    const res = await fetch(`/api/data/${file}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data, null, 2),
    });
    return res.ok;
  } catch (err) {
    console.error(`Error saving ${file}:`, err);
    return false;
  }
}
