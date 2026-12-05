import styled from "styled-components";

export const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
`;

export const ActionsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
`;

export const SButton = styled.button`
  background-color: ${(props) => props.bgColor || "#175c4c"};
  display: inline-flex;
  justify-content: center;
  align-items: center;
  padding: 0.6rem 1.6rem;
  color: #fff;
  font-weight: 600;
  border: none;
  border-radius: 3px;
  gap: 0.5rem;
  min-width: 120px;
  cursor: pointer;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  img {
    height: 16px;
  }
`;

export const StatusBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 0.8rem 1rem;
  border-radius: 3px;
  background-color: #f6f6f9;
  border: 1px solid #e3e9f3;
  font-size: 1.3rem;
`;

export const StatusRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  flex-wrap: wrap;
`;

export const StatusBadge = styled.span`
  display: inline-block;
  padding: 0.2rem 0.7rem;
  border-radius: 3px;
  font-size: 1.1rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #fff;
  background-color: ${(props) => {
    if (props.variant === "success") return "#175c4c";
    if (props.variant === "error") return "#d9534f";
    return "#6b7280";
  }};
`;

export const MetaText = styled.span`
  color: #555e6d;
  font-size: 1.2rem;
`;

export const ErrorText = styled.span`
  color: #d9534f;
  font-size: 1.2rem;
`;
