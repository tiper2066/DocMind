import { ArrowUp } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { PublishAllBar } from '@/components/home/PublishAllBar';
import { TypeCards } from '@/components/home/TypeCards';

export default function HomePage() {
    return (
        <main className='mx-auto max-w-6xl px-6 py-8 pb-28'>
            <div className='mb-12 flex flex-col gap-3'>
                <h1 className='font-heading text-heading-2 text-ink'>
                    어떤 문서를 만들까요?
                </h1>
                <p className='text-subtitle text-steel'>
                    유형을 선택하면 질문이 시작됩니다.
                </p>
            </div>
            <div className='grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3'>
                <TypeCards />
            </div>

            <Card
                title='프로덕션 버전에서 제공될 예정입니다'
                className='mt-5 border border-hairline bg-white p-6 ring-0'
            >
                <h3 className='font-heading text-heading-5 text-brand-navy'>
                    어떤 문서를 만들까요?
                </h3>
                <div className='relative'>
                    <textarea
                        placeholder='문서의 목적, 사용 처, 주요 내용을 자유롭게 입력해 주세요.'
                        className='min-h-32 w-full resize-none rounded-lg border border-hairline bg-page p-3 pr-14 text-sm text-ink placeholder:text-stone focus:ring-2 focus:ring-brand/30 focus:outline-none'
                    />
                    <button
                        type='button'
                        aria-label='맞춤 문서 생성'
                        className='absolute right-3 bottom-3 flex size-8 items-center justify-center rounded-md bg-brand text-on-primary transition-colors hover:bg-brand-pressed'
                    >
                        <ArrowUp className='size-4' />
                    </button>
                </div>
            </Card>

            <PublishAllBar />
        </main>
    );
}
