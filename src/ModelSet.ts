import { Model } from "./Model.js";
import { titleFields } from "./ListOptions.js";

/**
 * Models that belong together, such as the tables of one database. Models are identified
 * by metadata.name, which must be unique within the set; the order of the models is kept.
 */
export class ModelSet implements Iterable<Model> {
    private readonly byName = new Map<string, Model>();

    constructor(models: Iterable<Model> = []) {
        for (const model of models) {
            const name = model.metadata.name;
            if (this.byName.has(name))
                throw new Error(`Model set contains more than one model named ${name}`);
            this.byName.set(name, model);
        }
    }

    get models(): Model[] {
        return [...this.byName.values()];
    }

    get names(): string[] {
        return [...this.byName.keys()];
    }

    get size(): number {
        return this.byName.size;
    }

    get(name: string): Model | undefined {
        return this.byName.get(name);
    }

    has(name: string): boolean {
        return this.byName.has(name);
    }

    /**
     * Foreign keys whose referenced record can't be chosen by name: the referenced model is not in the set, or has no
     * title (titleFields), so it has no search filter. User interfaces choose references in a combobox searched by
     * title; give such models a title. One message per foreign key, empty when all are fine.
     */
    unsearchableReferences(): string[] {
        const problems: string[] = [];
        for (const model of this.byName.values())
            for (const field of model.fields) {
                const constraints: Array<{ name: string, value: any }> = Array.isArray(field.constraints)
                    ? field.constraints
                    : Object.entries(field.constraints ?? {}).map(([name, value]) => ({ name, value }));
                const key = constraints.find(c => c.name === 'foreignKey' || c.name === 'foreign_key')?.value;
                if (typeof key?.ref !== 'string') continue;
                const target = this.byName.get(key.ref);
                if (target === undefined)
                    problems.push(`${model.metadata.name}.${field.name} refers to ${key.ref}, which is not in the set`);
                else if (titleFields(target).length === 0)
                    problems.push(`${model.metadata.name}.${field.name} refers to ${key.ref}, which has no title to search its records by; give ${key.ref} a title`);
            }
        return problems;
    }

    [Symbol.iterator](): Iterator<Model> {
        return this.byName.values();
    }

    /** Builds the set from models in JSON form, as Model.fromJSON() reads them. */
    public static fromJSON(data: any[]): ModelSet {
        return new ModelSet(data.map(model => Model.fromJSON(model)));
    }
}
