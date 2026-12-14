import { filterDefinitions, sortDefinitions } from "./Query.js";
export const OP_NAMES = { '=': 'eq', '!=': 'ne', '<': 'lt', '<=': 'lte', '>': 'gt', '>=': 'gte' };
/** Names list parameters have or may have, which filters can't take. */
export const RESERVED_PARAMETERS = ['limit', 'offset', 'sort'];
/**
 * Name of the filter of a model with a title (titleFields): records whose title fields contain the text, ignoring
 * case. A model that defines a filter or field filter of this name keeps its own.
 */
export const SEARCH_FILTER = 'search';
/** Names of the fields a model's title is taken from when it declares none, in order of preference. */
export const TITLE_FIELD_NAMES = ['name', 'title', 'label', 'username', 'displayName', 'fullName'];
const TEXT_TYPES = new Set(['STRING', 'TEXT', 'string', 'UUID']);
/**
 * Fields that name a record: those of `title`, or else the first text field named as in TITLE_FIELD_NAMES; none
 * when the model has neither. A model with a title can be searched by it (the SEARCH_FILTER filter), so that a
 * reference to one of its records can be chosen by name.
 */
export function titleFields(model) {
    if (model.title !== undefined)
        return [...model.title];
    for (const name of TITLE_FIELD_NAMES) {
        const field = model.fields.find(f => f.name === name);
        if (field !== undefined && TEXT_TYPES.has(field.type))
            return [field.name];
    }
    return [];
}
const optionKey = (field, name) => name === '' ? field : `${field}.${name}`;
function checkField(model, name, where) {
    if (!model.fields.some(field => field.name === name))
        throw new Error(`${where} of model ${model.metadata.name} names unknown field ${name}`);
}
/** The ways records of the model can be sorted. */
export function sortOptions(model) {
    const options = [];
    for (const field of model.fields)
        for (const [definitionName, definition] of Object.entries(sortDefinitions(field.sortable))) {
            const direction = definition.direction ?? 'both';
            const first = definition.firstDirection;
            if (first !== undefined && direction !== 'both' && first !== direction)
                throw new Error(`Field ${field.name} of model ${model.metadata.name} is sorted first ${first}, which its direction ${direction} does not allow`);
            options.push({
                key: optionKey(field.name, definitionName),
                directions: direction !== 'both' ? [direction] : first === 'desc' ? ['desc', 'asc'] : ['asc', 'desc'],
                field: field.name, definitionName, definition,
            });
        }
    for (const [name, sortKeys] of Object.entries(model.sortings ?? {})) {
        for (const sortKey of sortKeys)
            if (sortKey.field !== undefined)
                checkField(model, sortKey.field, `Sort order ${name}`);
        options.push({ key: name, directions: ['asc'], sortKeys });
    }
    const keys = options.map(option => option.key);
    const twice = keys.find((key, i) => keys.indexOf(key) !== i);
    if (twice !== undefined)
        throw new Error(`Sort key ${twice} of model ${model.metadata.name} is defined twice; rename a sort order`);
    return options;
}
/** The filters of the model's records: one per parameter. */
export function filterOptions(model) {
    const options = [];
    for (const field of model.fields)
        for (const [definitionName, definition] of Object.entries(filterDefinitions(field.filterable))) {
            const name = optionKey(field.name, definitionName);
            const base = { field: field.name, definitionName, scope: 'field' };
            const fn = definition.function !== undefined ? { function: definition.function } : {};
            if (definition.ops !== undefined)
                for (const op of definition.ops)
                    options.push({ ...base, name: `${name}.${OP_NAMES[op]}`, input: 'value', op, valueType: 'field', ...fn });
            else if (definition.predicate !== undefined)
                options.push({
                    ...base, name, predicate: definition.predicate,
                    ...(definition.argument === undefined
                        ? { input: 'switch' }
                        : { input: 'value', valueType: definition.argument === true ? 'field' : definition.argument }),
                });
            else if (definition.otherField !== undefined) {
                checkField(model, definition.otherField, `Filter ${name}`);
                options.push({ ...base, name, input: 'switch', op: definition.op, otherField: definition.otherField, ...fn });
            }
            else if (definition.value !== undefined)
                options.push({ ...base, name, input: 'switch', op: definition.op, value: definition.value, ...fn });
            else
                options.push({ ...base, name, input: 'value', op: definition.op, valueType: 'field', ...fn });
        }
    for (const [name, filter] of Object.entries(model.filters ?? {})) {
        const base = { name, definitionName: name, scope: 'model' };
        if ('predicate' in filter) {
            options.push({
                ...base, predicate: filter.predicate,
                ...(filter.argument === undefined ? { input: 'switch' } : { input: 'value', valueType: filter.argument }),
            });
            continue;
        }
        checkField(model, filter.field, `Filter ${name}`);
        if (filter.otherField !== undefined)
            checkField(model, filter.otherField, `Filter ${name}`);
        options.push({
            ...base, input: 'switch', field: filter.field, op: filter.op,
            ...(filter.otherField !== undefined ? { otherField: filter.otherField } : { value: filter.value }),
        });
    }
    const title = titleFields(model);
    for (const field of title)
        checkField(model, field, 'Title');
    if (title.length > 0 && !options.some(option => option.name === SEARCH_FILTER))
        options.push({
            name: SEARCH_FILTER, definitionName: SEARCH_FILTER, scope: 'model', input: 'value',
            valueType: { type: 'STRING' }, search: title,
        });
    const names = new Set(RESERVED_PARAMETERS);
    for (const { name } of options) {
        if (names.has(name))
            throw new Error(`Query parameter ${name} of model ${model.metadata.name} is defined twice; rename a filter`);
        names.add(name);
    }
    return options;
}
//# sourceMappingURL=ListOptions.js.map