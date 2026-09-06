import { getCurrentUser, isAdmin } from "../../../site-auth";
export async function GET(){const user=await getCurrentUser();if(!user)return Response.json({error:"Não autenticado"},{status:401});return Response.json({user:{...user,isAdmin:isAdmin(user)}})}
