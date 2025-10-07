import { NextRequest,NextResponse } from "next/server";
import { ConnectionToDatabase } from "@/lib/db";
import User from "@/models/User";

export async function POST(request:NextRequest){
    try{
        const {email,password}=await request.json();

        if(!email || !password){
            return NextResponse.json(
                {error:"email and password are required"},
                {status:400}
            )
        }
        await ConnectionToDatabase();

        const existingUser = await User.findOne({email});

        if(existingUser){
            return NextResponse.json({
                error:"eamil is already registered"
            },{status:400})
        }
        await User.create({
            email,
            password
        })

        return NextResponse.json(
            {message:"User registered successfully"},
            {status:201}
        );
    }catch(e){
        return NextResponse.json(
            {error:"Failed to registered User"},
            {status:500}
        );
    }
}

