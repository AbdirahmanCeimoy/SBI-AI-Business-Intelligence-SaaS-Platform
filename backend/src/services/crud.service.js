/**
 * Generic CRUD service factory — eliminates boilerplate across controllers.
 * Usage: const svc = CrudService(Model, { populate: 'branch_id' })
 */
const CrudService = (Model, opts = {}) => {
  const { populate = '' } = opts;

  const getAll = async (filter, { page = 1, limit = 20, sort = { createdAt: -1 } } = {}) => {
    const skip = (Number(page) - 1) * Number(limit);
    const [data, total] = await Promise.all([
      Model.find(filter)
        .populate(populate)
        .sort(sort)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Model.countDocuments(filter),
    ]);
    return { data, total, page: Number(page), limit: Number(limit) };
  };

  const getOne = async (filter) => {
    const doc = await Model.findOne(filter).populate(populate).lean();
    return doc;
  };

  const createOne = async (data) => Model.create(data);

  const updateOne = async (filter, updates) =>
    Model.findOneAndUpdate(filter, updates, { new: true, runValidators: true }).lean();

  const deleteOne = async (filter) => Model.findOneAndDelete(filter).lean();

  return { getAll, getOne, createOne, updateOne, deleteOne };
};

module.exports = CrudService;
