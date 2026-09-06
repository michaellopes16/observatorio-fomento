import { and, eq, gt } from "drizzle-orm";
import { headers } from "next/headers";
import { getDb } from "../db";
import { sessions, users } from "../db/schema";
import { getChatGPTUser } from "./chatgpt-auth";

export const ADMIN_EMAIL="michaellb17@gmail.com";
export type SiteUser={email:string;name:string;role:"admin"|"user";source:"chatgpt"|"site";mustChangePassword:boolean};
const enc=new TextEncoder();
const bytesToBase64=(bytes:Uint8Array)=>btoa(String.fromCharCode(...bytes));
const base64ToBytes=(value:string)=>Uint8Array.from(atob(value),c=>c.charCodeAt(0));

export async function sha256(value:string){const hash=await crypto.subtle.digest("SHA-256",enc.encode(value));return bytesToBase64(new Uint8Array(hash))}
export async function hashPassword(password:string,salt?:string){const saltBytes=salt?base64ToBytes(salt):crypto.getRandomValues(new Uint8Array(16));const key=await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:saltBytes,iterations:100000},key,256);return{hash:bytesToBase64(new Uint8Array(bits)),salt:bytesToBase64(saltBytes)}}
export async function verifyPassword(password:string,salt:string,expected:string){const {hash}=await hashPassword(password,salt);return hash===expected}
export function randomToken(){return bytesToBase64(crypto.getRandomValues(new Uint8Array(32))).replaceAll("+","-").replaceAll("/","_").replaceAll("=","")}

export async function getCurrentUser():Promise<SiteUser|null>{
 const chatgpt=await getChatGPTUser();
 if(chatgpt){const email=chatgpt.email.toLowerCase();return{email,name:chatgpt.fullName||chatgpt.displayName,role:email===ADMIN_EMAIL?"admin":"user",source:"chatgpt",mustChangePassword:false}}
 const cookie=(await headers()).get("cookie")||"";const raw=cookie.split(";").map(x=>x.trim()).find(x=>x.startsWith("obs_session="))?.slice(12);if(!raw)return null;
 try{const db=getDb();const tokenHash=await sha256(decodeURIComponent(raw));const [row]=await db.select({email:users.email,name:users.name,role:users.role,active:users.active,mustChangePassword:users.mustChangePassword}).from(sessions).innerJoin(users,eq(sessions.userId,users.id)).where(and(eq(sessions.tokenHash,tokenHash),gt(sessions.expiresAt,new Date().toISOString()))).limit(1);if(!row?.active)return null;return{email:row.email,name:row.name,role:row.role==="admin"?"admin":"user",source:"site",mustChangePassword:row.mustChangePassword}}catch{return null}
}
export const isAdmin=(user:SiteUser)=>user.role==="admin"||user.email.toLowerCase()===ADMIN_EMAIL;
