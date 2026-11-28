import { Model, MongooseUpdateQueryOptions, PopulateOptions, ProjectionType, QueryFilter, QueryOptions, Types, UpdateQuery } from "mongoose";


export abstract class DBRepository<T>{
    
    constructor (public readonly _model : Model<T>){} 

    create = async(data : Partial<T>)=>{ 
        return this._model.create([data]);
    }

    findOne = async({filter , projection = {} , options = {}}
         : {filter : QueryFilter<T> , projection? :  ProjectionType<T> , options? : QueryOptions<T> }) =>{ 
        return this._model.findOne(filter , projection , options)
    }

    find = async({filter , options = {}} : {filter : QueryFilter<T> , options? : QueryOptions<T> })=>{
        let query = this._model.find(filter);
        if(options?.select) query = query.select(options?.select);
        if(options?.sort) query = query.sort(options?.sort);
        if(options?.skip) query = query.skip(options?.skip);
        if(options?.populate) query = query.populate(options?.populate as PopulateOptions);

        return await query.exec();
    }

    findById = async({id , options = {}} : {id : Types.ObjectId | string , options? : QueryOptions<T>}) =>{
        return this._model.findById(id , options);
    }

    findByIdAndUpdate  = async({id , update , options ={}} 
        : {id : Types.ObjectId | string , update : Partial<T> , options? : QueryOptions<T>}) =>{
            return this._model.findByIdAndUpdate(id , update , {new : true , runValidators : true , ...options});
        }

     findByOneAndUpdate  = async({filter , update , options ={}} 
        : {filter : QueryFilter<T> , update : Partial<T> , options? : QueryOptions<T>}) =>{
            return this._model.findOneAndUpdate(filter , update , {new : true , runValidators : true , ...options});
        }

    deleteMany = async({filter} : { filter : QueryFilter<T> })=>{
        return this._model.deleteMany(filter);
    }

    updateOne = async({filter , update , options} : { filter : QueryFilter<T> , update : UpdateQuery<T> , options? : MongooseUpdateQueryOptions<T> })=>{
        return this._model.updateOne(filter, update, options);
    }


}