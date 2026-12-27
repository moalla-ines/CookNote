// Modules natifs remplacés par des versions JavaScript pour les tests (Node.js).

jest.mock('react-native-mmkv', () => {
  const data = new Map<string, string>();
  return {
    createMMKV: () => ({
      getString: (key: string) => data.get(key),
      set: (key: string, value: string) => data.set(key, value),
      remove: (key: string) => data.delete(key),
    }),
  };
});

interface NodeCrypto {
  randomBytes: (size: number) => { toString: (encoding: string) => string };
  pbkdf2Sync: (password: string, salt: string, iterations: number, keylen: number, digest: string) => {
    toString: (encoding: string) => string;
  };
  randomUUID: () => string;
}

jest.mock('react-native-quick-crypto', () => {
  const nodeCrypto = jest.requireActual<NodeCrypto>('crypto');
  return {
    __esModule: true,
    default: {
      randomBytes: nodeCrypto.randomBytes,
      pbkdf2Sync: nodeCrypto.pbkdf2Sync,
      randomUUID: nodeCrypto.randomUUID,
    },
  };
});

// Système de fichiers simulé : les "fichiers" sont gardés dans un Set en mémoire.
jest.mock('@dr.pogodin/react-native-fs', () => {
  const files = new Set<string>();
  const strip = (path: string) => path.replace('file://', '');
  return {
    DocumentDirectoryPath: '/docs',
    exists: jest.fn(async (path: string) => files.has(strip(path)) || strip(path) === '/docs/photos'),
    mkdir: jest.fn(async () => undefined),
    copyFile: jest.fn(async (_from: string, into: string) => {
      files.add(strip(into));
    }),
    unlink: jest.fn(async (path: string) => {
      files.delete(strip(path));
    }),
  };
});
