import { EntitySchema, FieldSchema, IndexSchema, RelationSchema, SchemaRoot } from 'fusefx-modeldescription';
import { LogicalExpression } from 'fusefx-repositorycontract';

export function getParentFilter(
  schemaRoot: SchemaRoot,
  parentSchema: EntitySchema,
  childSchema: EntitySchema,
  parent: any,
): LogicalExpression | null {
  const pks: IndexSchema[] = parentSchema.indices.filter((i) => i.name === parentSchema.primaryKeyIndexName);
  const childToParentRelations: RelationSchema[] = schemaRoot.relations.filter(
    (r) => r.primaryEntityName === childSchema.name && r.foreignEntityName === parentSchema.name,
  );
  if (childToParentRelations.length <= 0) {
    return null;
  }
  const childToParentRelation: RelationSchema = childToParentRelations[0];
  const result: LogicalExpression = new LogicalExpression();

  const pk: IndexSchema | null = pks.length > 0 ? pks[0] : null;
  if (!pk || pk.memberFieldNames.length !== 1) {
    return null; // Not Supported
  }

  const parentIdFieldName: string | null = !pk || pk.memberFieldNames.length !== 1 ? null : pk.memberFieldNames[0];

  const parentField: FieldSchema | undefined = parentIdFieldName
    ? parentSchema.fields.find((f) => f.name === parentIdFieldName)
    : undefined;

  const parentIdFieldType: string = parentField ? parentField.type : 'int';
  const parentIdName: string = parentIdFieldName || 'id';
  result.predicates.push({
    operator: '==', // FUSE contract: FieldOperators.Equal
    fieldName: childToParentRelation.foreignKeyIndexName,
    valueSerialized: JSON.stringify(parent[parentIdName]),
  });
  return result;
}
