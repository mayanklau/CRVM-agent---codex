import {
  AfterViewChecked,
  Component,
  ElementRef,
  ViewChild,
} from '@angular/core';
import { CommonService } from '../../../services/common.service';
import RecordRTC from 'recordrtc';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-chatbot',
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.scss'],
})
export class ChatbotComponent implements AfterViewChecked {
  @ViewChild('messageDiv') chatContainer!: ElementRef;
  @ViewChild('waveCanvas') waveCanvas!: ElementRef<HTMLCanvasElement>;

  userText: string = '';
  messages: {
    text: string;
    sender: 'user' | 'bot' | 'bot-image' | 'system';
    isDownload?: boolean;
    downloadUrl?: string;
    fileName?: string;
  }[] = [];
  isLoading: boolean = false;
  recorder: RecordRTC | null = null;
  resultTxt: any;
  isRecording: boolean = false;
  previousQuestions: string[] = [];
  currentQuestionIndex: number = -1;
  audioContext: AudioContext | null = null;
  analyser: AnalyserNode | null = null;
  animationFrameId: number | null = null;
  firstSearch: boolean = true;
  showFeedbackForm: boolean = false;
  isDownload: boolean = false;

  feedbackQuestions = [
    {
      category: 'Accuracy',
      options: [
        'The response was factually incorrect',
        'The explanation lacked necessary detail',
        'The output didn’t align with my expectation',
      ],
    },
    {
      category: 'Relevance & Context',
      options: [
        'The response wasn’t relevant to my query',
        'The bot repeated itself unnecessarily',
        'It didn’t understand the context of my question',
      ],
    },
    {
      category: 'Response Quality',
      options: [
        'There were grammar or spelling issues',
        'The explanation was unclear or confusing',
        'The response took too long to appear',
      ],
    },
    {
      category: 'Safety, Bias, or Ethics',
      options: [
        'The content felt unsafe or inappropriate',
        'The response appeared biased',
        'There was a privacy concern in the answer',
      ],
    },
    {
      category: 'Functionality',
      options: [
        'The bot didn’t understand my input',
        'It responded randomly or irrelevantly',
      ],
    },
  ];

  selectedIssue: string = '';
  remarks: string = '';
  attachedFile: File | null = null;
  feedbackSuccess: boolean = false;
  requestId: string = '';
  timestamp: string = '';
  data: any;

  version = {
    width: '35px',
    height: '10px',
    color: '#74b9ff',
  };

  private subscription: Subscription | null = null;

  constructor(private commonService: CommonService) {}

  ngOnInit(): void {
    const id = this.commonService.getItem('id');

    if (!id) {
      return;
    }

    this.commonService
      .commonApiMethod('assetURL','GET', 'getUserDetails',{}, {}, id)
      .subscribe((res: any) => {
        this.data = res.user;
      });
  }

  ngAfterViewChecked() {
    this.scrollBottom();
  }

  // sendAiMessage(inputText?: string) {
  //   this.firstSearch = false;
  //   if (this.isLoading) return;
  //   const textToSend = inputText?.trim() || this.userText.trim();
  //   const payload = {
  //     message: textToSend,
  //   };
  //   if (textToSend) {
  //     this.messages.push({ text: textToSend, sender: 'user' });
  //     this.isLoading = true;
  //     this.subscription = this.commonService
  //       .commonApiMethod('aiUrl', 'POST', 'chatBot', {}, payload)
  //       .subscribe(
  //         (response) => {
  //           const result = response?.Result;
  //           if (result) {
  //             if (result.Text) {
  //               let formattedText = result.Text.replace(
  //                 /\*\*(.*?)\*\*/g,
  //                 '<strong>$1</strong>'
  //               )
  //                 .replace(/\*/g, '')
  //                 .replace(/\\n\\n/g, '<br />')
  //                 .replace(/\\n/g, '<br/>');
  //               this.messages.push({ text: formattedText, sender: 'bot' });
  //             }
  //             if (result.Image) {
  //               const imageSrc = `data:image/png;base64,${result.Image}`;
  //               this.messages.push({ text: imageSrc, sender: 'bot-image' });
  //             }
  //             if (result.File?.content) {
  //               const pdfBlob = this.base64ToBlob(
  //                 result.File.content,
  //                 'application/pdf'
  //               );
  //               const pdfUrl = URL.createObjectURL(pdfBlob);
  //               this.messages.push({
  //                 text: result.File.title || 'Download PDF Report',
  //                 sender: 'bot',
  //                 isDownload: true,
  //                 downloadUrl: pdfUrl,
  //                 fileName: `${result.File.title || 'report'}.pdf`,
  //               });
  //             }
  //           } else {
  //             this.messages.push({
  //               text: "Sorry, I didn't get that. Can you please try again?",
  //               sender: 'bot',
  //             });
  //           }
  //           this.isLoading = false;
  //           this.scrollBottom();
  //         },
  //         (error) => {
  //           console.error('Error:', error);
  //           this.messages.push({
  //             text: 'Sorry, something went wrong. Please try again later.',
  //             sender: 'bot',
  //           });
  //           this.isLoading = false;
  //         }
  //       );
  //     if (this.previousQuestions.length >= 10) {
  //       this.previousQuestions.shift();
  //     }
  //     this.previousQuestions.push(textToSend);
  //     this.currentQuestionIndex = this.previousQuestions.length;
  //     this.userText = '';
  //   }
  // }
  
  sendAiMessage(inputText?: string) {
    this.firstSearch = false;
    if (this.isLoading) return;

    const textToSend = inputText?.trim() || this.userText.trim();
    if (!textToSend) return;

    this.messages.push({ text: textToSend, sender: 'user' });
    this.isLoading = true;

    const payload = {
      query: textToSend
    };

    this.subscription = this.commonService
      .commonApiMethod('aiUrl', 'POST', 'offlineBot', {}, payload)
      .subscribe(
        (response) => {
          let botText = '';

          const result = response?.result;
          if (typeof result === 'string') {
            botText = result;
          }
          else if (Array.isArray(result)) {
            botText = result.flat().join(', ');
          }
          if (!botText) {
            botText = "Sorry, I didn't get that. Can you please try again?";
          }
          const formattedText = botText
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*/g, '')
            .replace(/\n\n/g, '<br />')
            .replace(/\n/g, '<br />');
          this.messages.push({
            text: formattedText,
            sender: 'bot'
          });
          this.isLoading = false;
          this.scrollBottom();
        },
        (error) => {
          console.error('Error:', error);
          this.messages.push({
            text: 'Sorry, something went wrong. Please try again later.',
            sender: 'bot'
          });
          this.isLoading = false;
        }
      );
    if (this.previousQuestions.length >= 10) {
      this.previousQuestions.shift();
    }
    this.previousQuestions.push(textToSend);
    this.currentQuestionIndex = this.previousQuestions.length;

    this.userText = '';
  }

  base64ToBlob(base64: string, mimeType: string): Blob {
    const byteCharacters = atob(base64);
    const byteArrays = [];
    for (let offset = 0; offset < byteCharacters.length; offset += 512) {
      const slice = byteCharacters.slice(offset, offset + 512);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }

    return new Blob(byteArrays, { type: mimeType });
  }

  simulateTypingEffect(fullText: string) {
    let currentText = '';
    let charIndex = 0;
    const typingSpeed = 30; // Typing speed in milliseconds

    this.isLoading = true;

    const typingInterval = setInterval(() => {
      if (charIndex < fullText.length) {
        currentText += fullText.charAt(charIndex);
        charIndex++;

        // Update the bot's message progressively
        if (
          this.messages.length === 0 ||
          this.messages[this.messages.length - 1].sender !== 'bot'
        ) {
          this.messages.push({ text: currentText, sender: 'bot' });
        } else {
          this.messages[this.messages.length - 1].text = currentText;
        }

        this.scrollBottom();
      } else {
        clearInterval(typingInterval);
        this.isLoading = false;
      }
    }, typingSpeed);
  }

  scrollBottom() {
    // const container = this.chatContainer.nativeElement;
    // const lastChild = container.lastElementChild;
    // if (lastChild) {
    //   lastChild.scrollIntoView({ behavior: 'smooth', block: 'end' });
    // }
  }

  stopResponse() {
    if (this.subscription) {
      this.subscription.unsubscribe();
      this.subscription = null;
    }
    this.messages.push({ text: '', sender: 'system' });
    this.isLoading = false;
  }

  startRecording() {
    this.firstSearch = false;
    this.isRecording = true;

    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        this.audioContext = new AudioContext();
        const source = this.audioContext.createMediaStreamSource(stream);

        this.analyser = this.audioContext.createAnalyser();
        source.connect(this.analyser);

        this.recorder = new RecordRTC(stream, {
          type: 'audio',
          mimeType: 'audio/wav',
          recorderType: RecordRTC.StereoAudioRecorder,
          desiredSampRate: 44100,
          numberOfAudioChannels: 1,
        });

        this.recorder.startRecording();
        this.drawWave();
      })
      .catch((error) => {
        this.isRecording = false;
        //Error Message to be Added
      });
  }

  drawWave() {
    if (!this.analyser || !this.waveCanvas) return;

    const canvas = this.waveCanvas.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      this.analyser!.getByteTimeDomainData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.beginPath();

      const sliceWidth = canvas.width / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * canvas.height) / 2;
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
        x += sliceWidth;
      }

      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.strokeStyle = '#74b9ff';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (this.isRecording) {
        this.animationFrameId = requestAnimationFrame(draw);
      }
    };

    draw();
  }

  stopRecording() {
    this.isRecording = false;

    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    if (this.recorder) {
      this.recorder.stopRecording(() => {
        const blob = this.recorder?.getBlob();
        if (blob) {
          this.uploadAudio(blob);
        }
      });
    }
  }

  uploadAudio(blob: Blob) {
    const formData = new FormData();
    formData.append('file', blob, 'voice.wav');

    this.commonService
      .commonApiMethod('botUrl', 'POST', 'uploadAudio', {}, formData)
      .subscribe({
        next: (response) => {
          this.resultTxt = response.result;
          console.log('Audio uploaded successfully:', response);
          this.sendAiMessage(this.resultTxt);
        },
        error: (error) => {
          console.error('Audio upload failed:', error);
        },
      });
  }

  onKeyUp(event: KeyboardEvent) {
    if (event.key === 'ArrowUp') {
      if (this.currentQuestionIndex > 0) {
        this.currentQuestionIndex--;
        this.userText = this.previousQuestions[this.currentQuestionIndex];
      }
    } else if (event.key === 'ArrowDown') {
      if (this.currentQuestionIndex < this.previousQuestions.length - 1) {
        this.currentQuestionIndex++;
        this.userText = this.previousQuestions[this.currentQuestionIndex];
      }
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.attachedFile = file;
    }
  }

  sendFeedbackEmail() {
    const subject = encodeURIComponent(
      `CRVM Copilot Feedback: ${this.selectedIssue}`
    );
    const body = encodeURIComponent(
      `Dear Support Team,
  
  Category: ${this.getCategoryForIssue(this.selectedIssue)}
  Issue: ${this.selectedIssue}
  Remarks: ${this.remarks}
  
  Timestamp: ${new Date().toLocaleString()}
  
  Regards,
  CRVM User`
    );
    const mailtoLink = `mailto:d-ug-cytwin-support@ey.net?subject=${subject}&body=${body}`;
    window.open(mailtoLink, '_blank');
  }

  getCategoryForIssue(issue: string): string {
    for (let section of this.feedbackQuestions) {
      if (section.options.includes(issue)) {
        return section.category;
      }
    }
    return 'Uncategorized';
  }

  clearChat() {
    this.messages = [];
    this.firstSearch = true;
  }

  usePrompt(promptText: string) {
    this.userText = promptText;
  }
  closeDisclaimer() {
    const disclaimer = document.querySelector('.ai-disclaimer');
    if (disclaimer) {
      disclaimer.remove();
    }
  }
}
