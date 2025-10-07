import mongoose, { mongo } from "mongoose";

const MONGODB_URL= process.env.MONGODB_URL!;

if(!MONGODB_URL){
    throw new Error("please define the mongodb uri in .env file")
}

let cached=global.mongoose;

if(!cached){
    cached=global.mongoose={conn:null,promise:null};
}
export async function ConnectionToDatabase(){
    if(cached.conn){
        return cached.conn
    }
    if(!cached.promise){
        const opts={
            bufferCommands:true,
            maxPoolSize:10,
        };
        cached.promise = mongoose.connect(MONGODB_URL, opts).then(()=>mongoose.connection);
    }   
    try{
        await cached.promise;
        cached.conn = mongoose.connection;
    }catch(e){
        cached.promise = null;
        throw new Error("checke database connection")
    }
    return cached.conn;
}


