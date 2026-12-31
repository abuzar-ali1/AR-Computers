// Narrow declarations for the node:sqlite calls used here. This project uses Node 22.13+ at runtime.
declare module "node:sqlite" {
  type Input = string | number | null;
  type RecordRow = Record<string, string | number>;
  export class DatabaseSync {
    constructor(location: string);
    exec(query: string): void;
    prepare(query: string): {
      get(...values: Input[]): RecordRow | undefined;
      all(...values: Input[]): RecordRow[];
      run(...values: Input[]): { changes: number };
    };
  }
}
