import mongoose, { Model, AnyKeys, HydratedDocument, CreateOptions, QueryFilter, ProjectionType, QueryOptions, FlattenMaps, PopulateOptions, UpdateWriteOpResult, MongooseUpdateQueryOptions, UpdateWithAggregationPipeline, UpdateQuery, DeleteResult } from "mongoose";
import { Ipaginate } from "../interface/paginate.interface";

export abstract class DatabaseRepository<TRawDocument> {
  constructor(protected model: Model<TRawDocument>) {}

  // Create one or multiple documents
  async create({
    data,
  }: {
    data: AnyKeys<TRawDocument>;
  }): Promise<HydratedDocument<TRawDocument>>;

  async create({
    data,
    options,
  }: {
    data: AnyKeys<TRawDocument>[];
    options?: CreateOptions;
  }): Promise<HydratedDocument<TRawDocument>[]>;

  async create({
    data,
    options,
  }: {
    data: AnyKeys<TRawDocument> | AnyKeys<TRawDocument>[];
    options?: CreateOptions;
  }): Promise<
    HydratedDocument<TRawDocument> | HydratedDocument<TRawDocument>[]
  > {
    return await this.model.create(data as any, options);
  }

  // Create one document
  async createOne({
    data,
    options = {},
  }: {
    data: AnyKeys<TRawDocument>;
    options?: CreateOptions;
  }): Promise<HydratedDocument<TRawDocument>> {
    const [doc] = await this.create({
      data: [data],
      options,
    });

    return doc as HydratedDocument<TRawDocument>;
  }

//   Finder methods



async findOne({
  filter,
  projection,
  options
}: {
  filter: QueryFilter<TRawDocument>,
  projection?: ProjectionType<TRawDocument> | null | undefined,
  options?: QueryOptions<TRawDocument> & { lean: false } | null | undefined
}): Promise<HydratedDocument<TRawDocument> | undefined | null>


async findOne({
  filter,
  projection,
  options
}: {
  filter: QueryFilter<TRawDocument>,
  projection?: ProjectionType<TRawDocument> | null | undefined,
  options?: QueryOptions<TRawDocument> & { lean: true } | null | undefined
}): Promise<FlattenMaps<TRawDocument> | undefined | null>

async findOne({
  filter = {},
  projection,
  options
}: {
  filter: QueryFilter<TRawDocument>,
  projection?: ProjectionType<TRawDocument> | null | undefined,
  options?: QueryOptions<TRawDocument> | null | undefined
}): Promise<HydratedDocument<TRawDocument> | FlattenMaps<TRawDocument> | undefined | null> {
  const doc = this.model.findOne(filter, projection)
  if (options?.populate) {
    doc.populate(options.populate as PopulateOptions[])
  }
  if (options?.lean) {
    doc.lean(options.lean)
  }

  return await doc.exec()
}

// find by id
async findById({
  id,
  projection,
  options
}: {
  id: mongoose.Types.ObjectId,
  projection?: ProjectionType<TRawDocument> | null | undefined,
  options?: QueryOptions<TRawDocument> & { lean?: false } | null | undefined
}): Promise<HydratedDocument<TRawDocument> | undefined | null>

async findById({
  id,
  projection,
  options
}: {
  id: mongoose.Types.ObjectId,
  projection?: ProjectionType<TRawDocument> | null | undefined,
  options?: QueryOptions<TRawDocument> & { lean: true } | null | undefined
}): Promise<FlattenMaps<TRawDocument> | undefined | null>

async findById({
  id,
  projection,
  options
}: {
  id: mongoose.Types.ObjectId,
  projection?: ProjectionType<TRawDocument> | null | undefined,
  options?: QueryOptions<TRawDocument> & { lean?: boolean } | null | undefined
}): Promise<HydratedDocument<TRawDocument> | FlattenMaps<TRawDocument> | undefined | null> {
  const doc = this.model.findById(id, projection)
  if (options?.populate) {
    doc.populate(options.populate as PopulateOptions[])
  }
  if (options?.lean) {
    doc.lean(options.lean)
  }

  return await doc.exec()
}


async find({
  filter = {},
  options = {},
}: {
  filter?: QueryFilter<TRawDocument>;
  projection?: ProjectionType<TRawDocument> | null | undefined;
  options?: QueryOptions<TRawDocument>;
}):Promise<HydratedDocument<TRawDocument>[]> {
  const doc = this.model.find(filter);
  if (options.select) {
    doc.select(options.select);
  }
  if (options.sort) {
    doc.sort(options.sort);
  }
  if (options.populate) {
    doc.populate(options.populate as PopulateOptions[]);
  }
  if (options.skip) {
    doc.skip(options.skip);
  }
  if (options.limit) {
    doc.limit(options.limit);
  }
  if (options.lean) {
    doc.lean(options.lean);
  }
  return await doc.exec();
}

async countDocuments({
  filter = {},
}: {
  filter?: QueryFilter<TRawDocument>,
}): Promise<number> {
  return await this.model.countDocuments(filter)
}


async paginate({
  filter = {},
  options = {},
  page = 1,
  limit = 5,
}: {
  filter?: QueryFilter<TRawDocument>;
  projection?: ProjectionType<TRawDocument> | null | undefined;
  options?: QueryOptions<TRawDocument>;
  page: number;
  limit: number;
}):Promise<Ipaginate<HydratedDocument<TRawDocument>>> {
  const skip = (page - 1) * limit;
  const count = await this.countDocuments({ filter });
  const pages = Math.ceil(count / limit);
  const docs = await this.find({
    filter,
    options: {
      skip,
      limit,
      ...options
    }
  });
  return { count, limit, pages, currentPage: page, docs };
}


async updateOne(
  {
    filter = {},
    update,
    options
  }: {
    filter: QueryFilter<TRawDocument>,
    update: UpdateQuery<TRawDocument> | UpdateWithAggregationPipeline,
    options?: MongooseUpdateQueryOptions<TRawDocument> | null
  }
): Promise<UpdateWriteOpResult> {
  return await this.model.updateOne(filter, update, options)
}




async updateMany(
  {
    filter = {},
    update,
    options
  }: {
    filter: QueryFilter<TRawDocument>,
    update: UpdateQuery<TRawDocument> | UpdateWithAggregationPipeline,
    options?: MongooseUpdateQueryOptions<TRawDocument> | null
  }
): Promise<UpdateWriteOpResult> {
  return await this.model.updateMany(filter, update, options)
}


async findOneAndUpdate(
  {
    filter = {},
    update,
    options
  }: {
    filter?: QueryFilter<TRawDocument>,
    update?: UpdateQuery<TRawDocument>,
    options?: QueryOptions<TRawDocument> | null
  }
): Promise<HydratedDocument<TRawDocument> | null> {
  return await this.model.findOneAndUpdate(filter, update, {
    returnDocument: 'after',
    ...options
  })
}

async findByIdAndUpdate(
  {
    id,
    update,
    options
  }: {
    id: mongoose.Types.ObjectId,
    update?: UpdateQuery<TRawDocument>,
    options?: QueryOptions<TRawDocument> | null
  }
): Promise<HydratedDocument<TRawDocument> | null> {
  return await this.model.findByIdAndUpdate(id, update, {
    returnDocument: 'after',
    ...options
  })
}


async findByIdAndDelete(
  {
    id,
  }: {
    id: mongoose.Types.ObjectId,
  }
): Promise<HydratedDocument<TRawDocument> | null> {
  return await this.model.findByIdAndDelete(id)
}




async findOneAndDelete(
  {
    filter = {},
  }: {
    filter?: QueryFilter<TRawDocument>,
  }
): Promise<HydratedDocument<TRawDocument> | null> {
  return await this.model.findOneAndDelete(filter)
}



async deleteOne(
  {
    filter = {},
  }: {
    filter: QueryFilter<TRawDocument>,
  }
): Promise<DeleteResult> {
  return await this.model.deleteOne(filter)
}




async deleteMany(
  {
    filter = {},
  }: {
    filter: QueryFilter<TRawDocument>,
  }
): Promise<DeleteResult> {
  return await this.model.deleteMany(filter)
}



}
