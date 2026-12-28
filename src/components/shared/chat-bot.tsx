'use client'

import { useState, useRef, useEffect, type FormEvent, type KeyboardEvent } from 'react'
import { MessageCircle, X, Send, RotateCcw } from 'lucide-react'
import { useTranslations, useLocale } from 'next-intl'
import { cn } from '@/lib/utils'

interface ChatMessage {
  id: string
  role: 'bot' | 'user'
  text: string
}

const MAX_USER_MESSAGES = 10

const ARABIC_DIACRITICS_REGEX = /[\u064B-\u065F\u0670]/g
const ARABIC_CHARS_REGEX = /[\u0600-\u06FF]/

const EN_GREETING_REGEX = /^(hi|hello|hey|good\s*(morning|afternoon|evening)|yo|greetings)[!.?\s]*$/i
const AR_GREETING_REGEX = /^(مرحبا|اهلا|أهلا|هلا|سلام|السلام\s*عليكم|هاي|صباح\s*الخير|مساء\s*الخير|اهلين|أهلين)[!.\u061F?\s]*$/i

function normalizeText(input: string): string {
  return input
    .trim()
    .replace(ARABIC_DIACRITICS_REGEX, '')
    .replace(/\s+/g, ' ')
}

function getMockReply(
  rawText: string,
  locale: string,
  replies: {
    greetingEn: string
    greetingAr: string
    fallbackEn: string
    fallbackAr: string
  }
): string {
  const text = normalizeText(rawText)

  if (EN_GREETING_REGEX.test(text)) {
    return replies.greetingEn
  }
  if (AR_GREETING_REGEX.test(text)) {
    return replies.greetingAr
  }

  const isArabic = ARABIC_CHARS_REGEX.test(text)
  if (isArabic) return replies.fallbackAr
  if (/[a-zA-Z]/.test(text)) return replies.fallbackEn

  return locale === 'ar' ? replies.fallbackAr : replies.fallbackEn
}

const STATIC_REPLIES = {
  greetingEn:
    'Hi there! Welcome to OFOQ Academy. This is a mock demo assistant — feel free to send another message to test the chat UI.',
  greetingAr:
    'أهلاً بك في أكاديمية أُفُق! هذه نسخة تجريبية من المساعد الذكي — جرّب إرسال رسالة أخرى لترى كيف يعمل.',
  fallbackEn:
    'This is just a demo! The chatbot is running in mock mode and only replies to greetings (Hi / Hello / مرحباً). In production, it connects to an n8n AI workflow and live database.',
  fallbackAr:
    'هذا مجرد عرض تجريبي (Demo)، لذا المساعد الذكي يعمل حالياً بوضع المحاكاة ولا يرد إلا على التحيات (مرحباً / Hi / Hello). في النسخة الكاملة يتصل بـ n8n وقاعدة بيانات حقيقية.',
}

export default function N8nChatbot() {
  const t = useTranslations('chatbot')
  const locale = useLocale()
  const isRtl = locale === 'ar'

  const getInitialGreeting = () => {
    const hour = new Date().getHours()
    const greeting = hour >= 4 && hour < 12 ? t('goodMorning') : t('goodEvening')
    return `${greeting}\n${t('howCanIHelp')}`
  }

  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'bot',
      text: `${new Date().getHours() >= 4 && new Date().getHours() < 12 ? t('goodMorning') : t('goodEvening')}\n${t('howCanIHelp')}`,
    },
  ])

  const containerRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const userMessageCount = messages.filter((m) => m.role === 'user').length
  const limitReached = userMessageCount >= MAX_USER_MESSAGES
  const showSuggestions = userMessageCount === 0 && !isTyping

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
      inputRef.current?.focus()
    }
  }, [isOpen, messages, isTyping])

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const sendMessage = (raw: string) => {
    const trimmed = raw.trim()
    if (!trimmed || limitReached || isTyping) return

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    }

    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setIsTyping(true)

    const replyText = getMockReply(trimmed, locale, STATIC_REPLIES)

    replyTimerRef.current = setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: replyText,
        },
      ])
      setIsTyping(false)
    }, 450)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  const handleReset = () => {
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current)
    setIsTyping(false)
    setInput('')
    setMessages([{ id: `welcome-${Date.now()}`, role: 'bot', text: getInitialGreeting() }])
  }

  const suggestions = [
    { text: t('faq.hi'), label: t('faq.hiLabel') },
    { text: t('faq.hello'), label: t('faq.helloLabel') },
    { text: t('faq.programs'), label: t('faq.programsLabel') },
  ]

  return (
    <div ref={containerRef} dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Chat Window */}
      {isOpen && (
        <div
          className={cn(
            'fixed bottom-24 right-6 z-50 flex h-[480px] max-h-[calc(100vh-8rem)] w-[350px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#286b91]/20 bg-white shadow-2xl animate-fade-in'
          )}
          role="dialog"
          aria-label={t('liveChat')}
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-l from-[#142b45] via-[#1e4a6e] to-[#286b91] px-4 py-3.5 text-white shadow-sm">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-sm font-bold">{t('liveChat')}</h2>
                <span className="shrink-0 rounded-full border border-[#f29d49]/50 bg-[#f29d49]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#ffd4a6]">
                  {t('demoBadge')}
                </span>
              </div>
              <p className="truncate text-[11px] text-white/80">{t('subtitle')}</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                title={t('reset')}
                aria-label={t('reset')}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/85 transition hover:bg-white/15 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title={t('close')}
                aria-label={t('close')}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/85 transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#f4f8fb] p-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'user'
              const msgIsArabic = ARABIC_CHARS_REGEX.test(msg.text)
              return (
                <div
                  key={msg.id}
                  className={cn('flex', isUser ? 'justify-end' : 'justify-start')}
                >
                  <div
                    dir={msgIsArabic ? 'rtl' : 'ltr'}
                    className={cn(
                      'max-w-[85%] whitespace-pre-line rounded-xl px-3.5 py-2.5 text-sm leading-relaxed shadow-xs',
                      isUser
                        ? 'rounded-br-sm bg-gradient-to-br from-[#142b45] to-[#286b91] text-white'
                        : 'rounded-bl-sm border border-[#d7e5ef] bg-white text-[#1f2d3d]'
                    )}
                  >
                    {msg.text}
                  </div>
                </div>
              )
            })}

            {isTyping && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1 rounded-xl rounded-bl-sm border border-[#d7e5ef] bg-white px-4 py-3 shadow-xs">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#286b91]/60 [animation-delay:-0.3s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#286b91]/60 [animation-delay:-0.15s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#286b91]/60" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Reply Suggestions */}
          {showSuggestions && (
            <div className="border-t border-dashed border-[#286b91]/20 bg-[#f4f8fb] px-3.5 py-2.5">
              <p className="mb-1.5 text-[11px] font-semibold text-[#5c6b7a]">
                {t('suggestedFaq')}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((item) => (
                  <button
                    key={item.text}
                    type="button"
                    onClick={() => sendMessage(item.text)}
                    className="rounded-full border border-[#286b91]/25 bg-white px-3 py-1 text-xs font-semibold text-[#286b91] transition hover:-translate-y-0.5 hover:border-[#286b91] hover:bg-[#286b91] hover:text-white"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Limit Banner */}
          {limitReached && (
            <div className="border-t border-amber-200 bg-amber-50 px-3.5 py-2 text-center text-xs text-amber-800">
              {t('maxLimitReached')}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#d7e5ef] bg-white px-3 py-2.5"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={limitReached ? t('maxLimitReached') : t('inputPlaceholder')}
              disabled={limitReached}
              className="min-w-0 flex-1 rounded-xl border border-[#c7e0ee] bg-[#f4f8fb] px-3 py-2 text-sm text-[#1f2d3d] outline-none transition placeholder:text-[#5c6b7a]/70 focus:border-[#286b91] focus:bg-white focus:ring-2 focus:ring-[#286b91]/15 disabled:cursor-not-allowed disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={limitReached || isTyping || !input.trim()}
              aria-label={t('send')}
              title={t('send')}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#286b91] to-[#3a8ab8] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className={cn('h-4 w-4', isRtl && '-scale-x-100')} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? t('close') : t('liveChat')}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#142b45] to-[#286b91] text-white shadow-lg shadow-[#142b45]/35 transition-all duration-200 hover:scale-105 hover:shadow-xl"
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  )
}
