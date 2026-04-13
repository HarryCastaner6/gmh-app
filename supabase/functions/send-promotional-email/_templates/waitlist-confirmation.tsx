import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
  Section,
  Hr,
} from 'https://esm.sh/@react-email/components@0.0.22'
import * as React from 'https://esm.sh/react@18.3.1'

interface WaitlistConfirmationProps {
  recipientName: string
  positionInLine?: number
}

export const WaitlistConfirmation = ({
  recipientName,
  positionInLine,
}: WaitlistConfirmationProps) => (
  <Html>
    <Head />
    <Preview>✅ You're on the Find Your Mentor Alpha Waitlist!</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={h1}>✅ Welcome to the Waitlist!</Heading>
          <Text style={headerText}>Find Your Mentor Alpha Launch</Text>
        </Section>

        <Section style={content}>
          <Text style={greeting}>Hello {recipientName},</Text>
          
          <Text style={paragraph}>
            Thank you for your interest in Find Your Mentor! You've been successfully 
            added to our Alpha Launch waitlist.
          </Text>

          {positionInLine && (
            <Section style={positionSection}>
              <Text style={positionText}>
                You're #{positionInLine} in line for early access!
              </Text>
            </Section>
          )}

          <Text style={paragraph}>
            <strong>What happens next:</strong>
          </Text>
          <Text style={bulletPoint}>📧 We'll notify you when spots become available</Text>
          <Text style={bulletPoint}>🎯 Priority access based on your position in line</Text>
          <Text style={bulletPoint}>🚀 First to know about the Alpha Launch event</Text>
          <Text style={bulletPoint}>💎 Exclusive founding member benefits when you join</Text>

          <Hr style={divider} />

          <Section style={exclusiveSection}>
            <Heading style={h2}>🌟 What You'll Get as a Founding Member</Heading>
            <Text style={benefitText}>• Lifetime platform access (normally $2,997 - introductory price $1,497)</Text>
            <Text style={benefitText}>• VIP Inner Circle status and exclusive events</Text>
            <Text style={benefitText}>• Public founding member recognition badge</Text>
            <Text style={benefitText}>• Priority mentor matching with our AI system</Text>
            <Text style={benefitText}>• Access to both Personal and Mentor Academies</Text>
            <Text style={benefitText}>• Early beta testing access to new features</Text>
          </Section>

          <Text style={paragraph}>
            Stay tuned for updates! We're working hard to create something truly 
            special for the mentorship community.
          </Text>

          <Section style={socialSection}>
            <Text style={socialText}>Follow our journey:</Text>
            <Text style={socialLinks}>
              <Link href="#" style={link}>LinkedIn</Link> • {' '}
              <Link href="#" style={link}>Twitter</Link> • {' '}
              <Link href="#" style={link}>Blog</Link>
            </Text>
          </Section>
        </Section>

        <Section style={footer}>
          <Text style={footerText}>
            Questions? Contact us at{' '}
            <Link href="mailto:hello@findyourmentor.com" style={link}>
              hello@findyourmentor.com
            </Link>
          </Text>
          <Text style={footerText}>
            Find Your Mentor Team<br />
            Connecting wisdom with ambition
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export default WaitlistConfirmation

const main = {
  backgroundColor: '#f6f9fc',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
}

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0 48px',
  marginBottom: '64px',
}

const header = {
  padding: '32px 24px',
  backgroundColor: '#10b981',
  textAlign: 'center' as const,
}

const h1 = {
  color: '#ffffff',
  fontSize: '32px',
  fontWeight: '700',
  margin: '0 0 8px',
  textAlign: 'center' as const,
}

const headerText = {
  color: '#ffffff',
  fontSize: '18px',
  fontWeight: '600',
  margin: '0',
  textAlign: 'center' as const,
  opacity: 0.9,
}

const content = {
  padding: '0 24px',
}

const greeting = {
  color: '#1f2937',
  fontSize: '18px',
  fontWeight: '600',
  margin: '32px 0 24px',
}

const h2 = {
  color: '#1e3a8a',
  fontSize: '24px',
  fontWeight: '700',
  margin: '24px 0 16px',
}

const paragraph = {
  color: '#374151',
  fontSize: '16px',
  lineHeight: '1.6',
  margin: '16px 0',
}

const positionSection = {
  backgroundColor: '#fef3c7',
  padding: '20px',
  borderRadius: '8px',
  margin: '24px 0',
  textAlign: 'center' as const,
  border: '2px solid #f59e0b',
}

const positionText = {
  color: '#92400e',
  fontSize: '20px',
  fontWeight: '700',
  margin: '0',
}

const bulletPoint = {
  color: '#374151',
  fontSize: '16px',
  margin: '8px 0',
  lineHeight: '1.5',
}

const divider = {
  borderColor: '#e5e7eb',
  margin: '32px 0',
}

const exclusiveSection = {
  backgroundColor: '#eff6ff',
  padding: '24px',
  borderRadius: '8px',
  margin: '24px 0',
  border: '1px solid #3b82f6',
}

const benefitText = {
  color: '#374151',
  fontSize: '16px',
  margin: '8px 0',
  paddingLeft: '16px',
}

const socialSection = {
  textAlign: 'center' as const,
  margin: '32px 0',
  padding: '24px',
  backgroundColor: '#f9fafb',
  borderRadius: '8px',
}

const socialText = {
  color: '#1f2937',
  fontSize: '16px',
  fontWeight: '600',
  margin: '0 0 12px',
}

const socialLinks = {
  color: '#374151',
  fontSize: '16px',
  margin: '0',
}

const footer = {
  borderTop: '1px solid #e5e7eb',
  padding: '32px 24px 0',
  textAlign: 'center' as const,
}

const footerText = {
  color: '#6b7280',
  fontSize: '14px',
  lineHeight: '1.5',
  margin: '8px 0',
}

const link = {
  color: '#1e3a8a',
  textDecoration: 'underline',
}