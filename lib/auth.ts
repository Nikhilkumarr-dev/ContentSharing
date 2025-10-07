import  CredentialsProvider  from "next-auth/providers/credentials";
import type { NextAuthOptions, Session, User as NextAuthUser } from "next-auth";
import type { AdapterUser } from "next-auth/adapters";
import type { JWT } from "next-auth/jwt";
import { ConnectionToDatabase } from "./db";
import bcrypt from "bcryptjs";
import User from "@/models/User";
export const authOptions: NextAuthOptions ={
    providers:[
        CredentialsProvider({
            name:"Credentials",
            credentials:{
                email: { label: "Email", type: "text" },
                password: { label: "Password", type: "password" }
            },
           async authorize(credentials){
                if(!credentials?.email || !credentials?.password){
                    throw new Error("missing email or password");
                }

                try{
                    await ConnectionToDatabase()
                    const user = await User.findOne({email:credentials.email})

                    if(!user){
                        throw new Error("No user")
                    }

                    const isValid = await bcrypt.compare(
                        credentials.password,
                        user.password
                    )

                    if(!isValid){
                        throw new Error("Invalid password ")
                    }
                    return {
                        id:user._id.toString(),
                        email:user.email
                    }
                }catch(e){
                    throw new Error("error at server")
                }
           }
        })
    ],
    callbacks:{
        async jwt({token,user}: { token: JWT; user?: NextAuthUser | AdapterUser | null }){
            if(user){
                token.id = user.id as string
            }
            return token
        },
        async session({session,token}: { session: Session; token: JWT }){
            if(session.user){
                session.user.id = token.id as string
            }
            return session
        }
    },
    pages:{
        signIn:"/login",
        error:"/login"
    },
    session:{
        strategy:"jwt",
        maxAge: 30 * 24 * 60 * 60 
    },
    secret:process.env.NEXT_AUTH_SECRET
};