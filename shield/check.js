'use strict';
// A local triage tool. Only return rule identifiers, never the input.
function checkMessage(input) {
 const s=input.normalize('NFKC').toLowerCase().replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g,'').replace(/\s+/g,' ').trim();
 if(!s)return {level:'empty',flags:[]};
 const flags=[];
 const secret=/(?:seed|recovery|backup|secret|mnemonic)[ -]*(?:phrase|words?)|private[ -]*key|(?:12|24)\s*(?:words|слов)|сид[ -]?фраз|фраз[ауыеой]{1,2} восстанов|приватн\S* ключ|секретн\S* фраз|мнемонич\S* фраз|код (?:из смс|подтверждения)|\b(?:otp|2fa code)\b/;
 const request=/(?:\b(?:enter|give|provide|type|send|verify|share|submit|upload|confirm|import|paste|reply|reveal|validate|input|supply|need|request)\b|введ|ввод|пришли|отправ|сообщ|поделит|укаж|назов|подтверд|встав|предостав|переда|заполн|требу)/;
 const critical=s.split(/[.!?;。]/).some(line=>secret.test(line)&&request.test(line.replace(/(?:never|do not|don't|don’t)\s+(?:ever\s+)?\w+|не (?:ввод|отправ|сообщ|переда|делит|раскрыв|указ|назов)\S*/g,'')));
 if(secret.test(s))flags.push(critical?'request':'mention');
 if(/urgently?|\burgent\b|immediately|last chance|suspend|within \d+|deadline|blocked|act now|срочн|немедлен|заблоки|в течение \d+|последний шанс|до конца дня/.test(s))flags.push('rush');
 if(/https?:\/\/|www\.|[\w-]+\.(?:com|org|io|net|xyz|app|ru|info|dev|top|click|link|co|me|site|finance|wallet|invalid)\b|qr[ -]?(?:code|код)|по ссылк|click (?:here|this|the link)/.test(s))flags.push('link');
 if(/install\b|download\b|\.apk\b|скача|установи|установк|удал[её]нн\S* доступ|remote access/.test(s))flags.push('install');
 if(/(?:send|transfer|move|deposit|pay)\b.{0,45}\b(?:assets|wallet|funds|fee|bitcoin|eth|usdt|btc|address|crypto)|переве(?:ди|ст)|перешлите|оплатит|отправ\S* .{0,26}(?:средств|монет|адрес|комисси)|safe wallet/.test(s))flags.push('pay');
 if(/connect (?:your )?wallet|sign (?:this |a |the )?(?:message|transaction)|подключ\S* (?:свой )?кошел|подпиш\S* (?:транзакц|сообщен)/.test(s))flags.push('wallet');
 if(/quantum|квантов|миграци|migrat/.test(s))flags.push('context');
 const actions=flags.filter(f=>['pay','install','wallet','link'].includes(f)).length;
 const high=critical||actions>0&&(flags.includes('rush')||actions>1||flags.includes('context')&&!flags.includes('link'));
 return {level:high?'high':flags.some(f=>f!=='context')?'review':'unknown',flags}
}
if(typeof module!=='undefined')module.exports=checkMessage;
