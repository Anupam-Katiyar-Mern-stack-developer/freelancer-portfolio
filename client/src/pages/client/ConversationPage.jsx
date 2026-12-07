import {useEffect,useState} from 'react';
import {useParams} from 'react-router-dom';
import useReduxQuery from '../../hooks/useReduxQuery.js';
import useReduxAction from '../../hooks/useReduxAction.js';
import {fetchConversation,replyConversation} from '../../store/thunks/workflow.thunks.js';
import {AdminCard,AdminButton,FormField,Alert,LoadingState} from '../../components/common/admin/index.js';
import MessageThread from '../../components/common/admin/MessageThread.jsx';
import Logo from '../../components/common/Logo.jsx';
export default function ConversationPage(){
 const {token}=useParams();const query=useReduxQuery('workflow',fetchConversation,token);const action=useReduxAction('workflow',replyConversation);const [body,setBody]=useState('');const [notice,setNotice]=useState('');
 useEffect(()=>{const timer=setInterval(()=>{if(document.visibilityState==='visible')query.reload();},15000);return()=>clearInterval(timer);},[query.reload]);
 async function send(event){event.preventDefault();const result=await action.execute({token,data:{body}});if(result.ok){setBody('');setNotice('Your message was received.');query.reload();}}
 async function ready(){const result=await action.execute({token,data:{ready:true}});if(result.ok){setNotice('The studio has been notified that you are ready to proceed. Final scope and terms will be agreed separately.');query.reload();}}
 return <main className="min-h-screen bg-slate-50 px-4 py-10"><div className="mx-auto max-w-3xl"><Logo className="mx-auto mb-8 h-14 w-auto"/>{query.loading&&!query.data?<LoadingState/>:query.error&&!query.data?<Alert>{query.error}</Alert>:<AdminCard title={query.data?.businessName+' · Project conversation'} description="Your private space to discuss the project with the studio."><MessageThread messages={query.data?.messages} clientView/><div className="my-5"><Alert>{action.error||query.error}</Alert>{notice&&<Alert variant="success">{notice}</Alert>}</div><form onSubmit={send} className="space-y-4"><FormField label="Your reply" as="textarea" required maxLength={10000} value={body} disabled={action.loading} onChange={event=>setBody(event.target.value)}/><div className="flex flex-wrap gap-3"><AdminButton type="submit" loading={action.loading}>Send reply</AdminButton><AdminButton type="button" variant="secondary" disabled={action.loading||query.data?.dealReady} onClick={ready}>{query.data?.dealReady?'Interest shared':'I’m ready to proceed'}</AdminButton></div></form></AdminCard>}</div></main>;
}
