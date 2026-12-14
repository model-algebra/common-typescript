import type { ArgumentType, Filterable, ModelFilter, Op, Sortable, SortDefinition, SortKey } from "./Model.js";
/** The parts of a model the options come from; Model and models in JSON form have them. */
export interface ListModel {
    metadata: {
        name: string;
    };
    fields: Array<{
        name: string;
        type: string;
        parameters?: Record<string, any>;
        sortable?: Sortable;
        filterable?: Filterable;
    }>;
    sortings?: Record<string, SortKey[]>;
    filters?: Record<string, ModelFilter>;
    /** Fields that name a record; see titleFields. */
    title?: string[];
}
export interface SortOption {
    /** Key in sort parameters. */
    key: string;
    /** Directions records can be sorted in by this key, the one to sort in first at the start. */
    directions: Array<'asc' | 'desc'>;
    /** For a sortable field: the field, the name of its definition ('' if unnamed) and the definition. */
    field?: string;
    definitionName?: string;
    definition?: SortDefinition;
    /** For a sort order of the model: its keys. */
    sortKeys?: SortKey[];
}
export interface FilterOption {
    /** Name of the filter parameter. */
    name: string;
    /** 'value': the client gives a value; 'switch': the client only switches the filter on. */
    input: 'value' | 'switch';
    /** Field filters, and rules of the model: the field the filter is about. */
    field?: string;
    /** Field filters: the name of the definition ('' if unnamed). Filters of the model: their name. */
    definitionName: string;
    /** Comparison: operator, and the fixed value or the other field it compares with, if any. */
    op?: Op;
    value?: unknown;
    otherField?: string;
    /** Compare function(value, row) instead of the value. */
    function?: string;
    /** predicate(value, row[, argument]) for fields, predicate(row[, argument]) for the model. */
    predicate?: string;
    /** Type of the value the client gives: 'field' for one of the field's type. */
    valueType?: 'field' | ArgumentType;
    scope: 'field' | 'model';
    /** The search filter (SEARCH_FILTER): the title fields whose text it looks for. */
    search?: string[];
}
export declare const OP_NAMES: Record<Op, string>;
/** Names list parameters have or may have, which filters can't take. */
export declare const RESERVED_PARAMETERS: string[];
/**
 * Name of the filter of a model with a title (titleFields): records whose title fields contain the text, ignoring
 * case. A model that defines a filter or field filter of this name keeps its own.
 */
export declare const SEARCH_FILTER = "search";
/** Names of the fields a model's title is taken from when it declares none, in order of preference. */
export declare const TITLE_FIELD_NAMES: string[];
/**
 * Fields that name a record: those of `title`, or else the first text field named as in TITLE_FIELD_NAMES; none
 * when the model has neither. A model with a title can be searched by it (the SEARCH_FILTER filter), so that a
 * reference to one of its records can be chosen by name.
 */
export declare function titleFields(model: ListModel): string[];
/** The ways records of the model can be sorted. */
export declare function sortOptions(model: ListModel): SortOption[];
/** The filters of the model's records: one per parameter. */
export declare function filterOptions(model: ListModel): FilterOption[];
//# sourceMappingURL=ListOptions.d.ts.map